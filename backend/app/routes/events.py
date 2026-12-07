
from datetime import datetime, timezone
from typing import Optional
from uuid import uuid4

from fastapi import APIRouter, HTTPException, Query

from backend.app.database import (
    security_events_collection,
    alerts_collection
)

from backend.app.schemas.event import SecurityEventCreate

from backend.app.services.rule_engine import evaluate_event


router = APIRouter(
    prefix="/api/events",
    tags=["Security Events"]
)


SEVERITY_RANK = {
    "INFORMATIONAL": 0,
    "LOW": 1,
    "MEDIUM": 2,
    "HIGH": 3,
    "CRITICAL": 4
}


def get_combined_severity(matched_rules, event_severity):
    severities = [event_severity.upper()]

    for rule in matched_rules:
        severities.append(rule["severity"].upper())

    return max(
        severities,
        key=lambda severity: SEVERITY_RANK.get(severity, 0)
    )


# ==========================================
# CREATE SECURITY EVENT + RULE-BASED ALERT
# ==========================================

@router.post("/")
async def create_security_event(event: SecurityEventCreate):

    try:
        timestamp = datetime.now(timezone.utc)

        event_data = event.model_dump()

        # Generate unique event ID
        event_id = str(uuid4())

        event_data["event_id"] = event_id
        event_data["timestamp"] = timestamp

        # 1. Evaluate custom JSON and YAML rules
        rule_result = evaluate_event(event_data)

        matched_rules = rule_result["matched_rules"]
        rule_alert = rule_result["rule_detected"]

        # 2. Combine severity
        combined_severity = get_combined_severity(
            matched_rules,
            event_data["severity"]
        )

        event_data["severity"] = combined_severity
        event_data["rule_detected"] = rule_alert
        event_data["ml_detected"] = False
        event_data["detection_sources"] = (
            ["RULE_ENGINE"] if rule_alert else []
        )

        # 3. Store security event
        event_result = await security_events_collection.insert_one(
            event_data
        )

        # 4. Create one consolidated alert if rules match
        alert_id = None

        if rule_alert:

            alert_record = {
                "alert_id": str(uuid4()),

                "title": "Security Threat Detected",

                "alert_type": "RULE_BASED_DETECTION",

                "description": (
                    "Security activity matched one or more "
                    "configured detection rules."
                ),

                "severity": combined_severity,

                "classification": "Rule-Based Detection",

                "attack_probability": None,

                "confidence": None,

                "prediction_id": None,

                "event_id": event_id,

                "source_ip": event_data["source_ip"],

                "destination_ip": event_data["destination_ip"],

                "timestamp": timestamp,

                "status": "OPEN",

                "is_simulated": event_data["is_simulated"],

                "model_name": None,

                "ml_detected": False,

                "rule_detected": True,

                "detection_sources": ["RULE_ENGINE"],

                "matched_rules": matched_rules
            }

            alert_result = await alerts_collection.insert_one(
                alert_record
            )

            alert_id = str(alert_result.inserted_id)

        # 5. Return result
        return {
            "message": "Security event processed successfully",

            "event": {
                "id": str(event_result.inserted_id),
                "event_id": event_id,
                "source_ip": event_data["source_ip"],
                "destination_ip": event_data["destination_ip"],
                "event_type": event_data["event_type"],
                "protocol": event_data["protocol"],
                "source_port": event_data.get("source_port"),
                "destination_port": event_data.get("destination_port"),
                "description": event_data["description"],
                "severity": combined_severity,
                "is_simulated": event_data["is_simulated"],
                "timestamp": timestamp.isoformat()
            },

            "rule_detection": {
                "rules_checked": rule_result["rules_checked"],
                "rules_matched": rule_result["rules_matched"],
                "matched_rules": matched_rules,
                "rule_detected": rule_alert
            },

            "alert_generated": rule_alert,
            "alert_id": alert_id
        }

    except Exception as error:
        import traceback
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=f"Failed to process security event: {str(error)}"
        )


# ==========================================
# GET AND FILTER SECURITY EVENTS
# ==========================================

@router.get("/")
async def get_security_events(
    limit: int = Query(default=50, ge=1, le=100),
    event_type: Optional[str] = None,
    severity: Optional[str] = None,
    is_simulated: Optional[bool] = None,
    search: Optional[str] = None
):

    try:
        filters = {}

        if event_type:
            filters["event_type"] = event_type

        if severity:
            filters["severity"] = severity.upper()

        if is_simulated is not None:
            filters["is_simulated"] = is_simulated

        if search:
            filters["$or"] = [
                {"source_ip": {"$regex": search, "$options": "i"}},
                {"destination_ip": {"$regex": search, "$options": "i"}},
                {"description": {"$regex": search, "$options": "i"}},
                {"event_type": {"$regex": search, "$options": "i"}}
            ]

        total = await security_events_collection.count_documents(filters)

        cursor = (
            security_events_collection
            .find(filters)
            .sort("timestamp", -1)
            .limit(limit)
        )

        events = await cursor.to_list(length=limit)

        for event in events:
            event["id"] = str(event.pop("_id"))

            if isinstance(event.get("timestamp"), datetime):
                event["timestamp"] = event["timestamp"].isoformat()

        return {
            "total": total,
            "returned": len(events),
            "events": events
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve events: {str(error)}"
        )
