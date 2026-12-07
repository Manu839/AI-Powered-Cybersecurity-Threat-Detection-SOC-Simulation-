
from datetime import datetime, timezone
from random import choice, randint, uniform
from uuid import uuid4
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from backend.app.database import (
    security_events_collection,
    predictions_collection,
    alerts_collection
)

from backend.app.services.ml_service import (
    predict_network_traffic
)

from backend.app.services.rule_engine import (
    evaluate_event
)


router = APIRouter(
    prefix="/api/simulation",
    tags=["Security Event Simulation"]
)

# Current ML alert threshold
ALERT_THRESHOLD = 0.70

SEVERITY_RANK = {
    "INFORMATIONAL": 0,
    "LOW": 1,
    "MEDIUM": 2,
    "HIGH": 3,
    "CRITICAL": 4
}


class SimulationRequest(BaseModel):
    scenario: Literal[
        "NORMAL",
        "PORT_SCAN",
        "BRUTE_FORCE",
        "DOS"
    ]

    count: int = Field(default=5, ge=1, le=20)


def get_alert_severity(attack_probability: float):

    if attack_probability >= 0.95:
        return "CRITICAL"
    elif attack_probability >= 0.85:
        return "HIGH"
    elif attack_probability >= 0.70:
        return "MEDIUM"
    elif attack_probability >= 0.60:
        return "LOW"

    return None


def generate_network_features(scenario: str):

    features = {
        "dur": round(uniform(0.01, 2.0), 4),
        "proto": choice(["tcp", "udp"]),
        "service": choice(["http", "dns", "-"]),
        "state": "FIN",
        "spkts": randint(2, 15),
        "dpkts": randint(2, 15),
        "sbytes": randint(100, 1500),
        "dbytes": randint(100, 2000),
        "rate": round(uniform(1, 100), 4),
        "sttl": 64,
        "dttl": 64,
        "sload": round(uniform(100, 5000), 4),
        "dload": round(uniform(100, 5000), 4),
        "sloss": 0,
        "dloss": 0,
        "sinpkt": round(uniform(1, 100), 4),
        "dinpkt": round(uniform(1, 100), 4),
        "sjit": round(uniform(0, 10), 4),
        "djit": round(uniform(0, 10), 4),
        "swin": 255,
        "stcpb": randint(0, 100000),
        "dtcpb": randint(0, 100000),
        "dwin": 255,
        "tcprtt": round(uniform(0, 1), 4),
        "synack": round(uniform(0, 1), 4),
        "ackdat": round(uniform(0, 1), 4),
        "smean": randint(50, 500),
        "dmean": randint(50, 500),
        "trans_depth": 0,
        "response_body_len": 0,
        "ct_srv_src": randint(1, 5),
        "ct_state_ttl": randint(0, 3),
        "ct_dst_ltm": randint(1, 5),
        "ct_src_dport_ltm": randint(1, 5),
        "ct_dst_sport_ltm": randint(1, 5),
        "ct_dst_src_ltm": randint(1, 5),
        "is_ftp_login": 0,
        "ct_ftp_cmd": 0,
        "ct_flw_http_mthd": 0,
        "ct_src_ltm": randint(1, 5),
        "ct_srv_dst": randint(1, 5),
        "is_sm_ips_ports": 0
    }

    if scenario == "PORT_SCAN":
        features.update({
            "proto": "tcp",
            "state": "INT",
            "spkts": randint(20, 80),
            "dpkts": randint(1, 5),
            "ct_srv_src": randint(15, 30),
            "ct_dst_ltm": randint(15, 30),
            "ct_src_dport_ltm": randint(15, 30),
            "ct_dst_src_ltm": randint(15, 30),
            "rate": round(uniform(100, 500), 4)
        })

    elif scenario == "BRUTE_FORCE":
        features.update({
            "proto": "tcp",
            "service": "ftp",
            "state": "INT",
            "is_ftp_login": 1,
            "ct_ftp_cmd": randint(5, 15),
            "ct_srv_src": randint(10, 25),
            "ct_src_ltm": randint(10, 25),
            "rate": round(uniform(50, 200), 4)
        })

    elif scenario == "DOS":
        features.update({
            "proto": "udp",
            "state": "INT",
            "spkts": randint(100, 500),
            "dpkts": randint(1, 10),
            "sbytes": randint(10000, 50000),
            "dbytes": randint(100, 1000),
            "rate": round(uniform(500, 2000), 4),
            "sload": round(uniform(100000, 500000), 4),
            "ct_srv_src": randint(20, 50),
            "ct_state_ttl": randint(5, 10)
        })

    return features


def get_combined_severity(ml_severity, matched_rules):

    severities = []

    if ml_severity:
        severities.append(ml_severity)

    for rule in matched_rules:
        severities.append(rule["severity"])

    if not severities:
        return "INFORMATIONAL"

    return max(
        severities,
        key=lambda severity: SEVERITY_RANK.get(severity, 0)
    )


@router.post("/run")
async def run_simulation(request: SimulationRequest):

    results = []

    try:

        for _ in range(request.count):

            features = generate_network_features(
                request.scenario
            )

            source_ip = f"192.0.2.{randint(1, 254)}"
            destination_ip = f"198.51.100.{randint(1, 254)}"

            timestamp = datetime.now(timezone.utc)

            # 1. ML DETECTION

            prediction = predict_network_traffic(features)

            prediction_id = str(uuid4())

            probability = prediction["attack_probability"]

            ml_alert = (
                prediction["prediction"] == 1
                and probability >= ALERT_THRESHOLD
            )

            ml_severity = (
                get_alert_severity(probability)
                if ml_alert else None
            )

            # 2. RULE-BASED DETECTION

            rule_result = evaluate_event(features)

            matched_rules = rule_result["matched_rules"]

            rule_alert = rule_result["rule_detected"]

            # 3. COMBINE DETECTION RESULTS

            detection_sources = []

            if ml_alert:
                detection_sources.append("MACHINE_LEARNING")

            if rule_alert:
                detection_sources.append("RULE_ENGINE")

            alert_generated = ml_alert or rule_alert

            combined_severity = get_combined_severity(
                ml_severity,
                matched_rules
            )

            # 4. SAVE SECURITY EVENT

            event_id = str(uuid4())

            event_record = {
                "event_id": event_id,
                "source_ip": source_ip,
                "destination_ip": destination_ip,
                "event_type": request.scenario,
                "protocol": features["proto"].upper(),
                "source_port": randint(1024, 65535),
                "destination_port": choice([21, 22, 53, 80, 443]),
                "description": (
                    f"Synthetic {request.scenario} scenario event"
                ),
                "severity": combined_severity,
                "is_simulated": True,
                "timestamp": timestamp,
                "rule_detected": rule_alert,
                "ml_detected": ml_alert,
                "detection_sources": detection_sources
            }

            await security_events_collection.insert_one(
                event_record
            )

            # 5. SAVE PREDICTION

            prediction_record = {
                **prediction,
                "prediction_id": prediction_id,
                "timestamp": timestamp,
                "is_simulated": True,
                "model_name": "Random Forest",
                "model_version": "1.0",
                "source_ip": source_ip,
                "destination_ip": destination_ip,
                "scenario": request.scenario,
                "rule_detected": rule_alert,
                "matched_rules": matched_rules,
                "detection_sources": detection_sources
            }

            await predictions_collection.insert_one(
                prediction_record
            )

            # 6. CREATE ONE CONSOLIDATED ALERT

            alert_id = None

            if alert_generated:

                alert_record = {
                    "alert_id": str(uuid4()),

                    "title": (
                        f"{request.scenario} Activity Detected"
                    ),

                    "alert_type": "HYBRID_THREAT_DETECTION",

                    "description": (
                        "Potentially suspicious simulated network "
                        "activity detected by the hybrid detection engine."
                    ),

                    "severity": combined_severity,

                    "classification": prediction["classification"],

                    "attack_probability": probability,

                    "confidence": prediction["confidence"],

                    "prediction_id": prediction_id,

                    "event_id": event_id,

                    "source_ip": source_ip,

                    "destination_ip": destination_ip,

                    "timestamp": timestamp,

                    "status": "OPEN",

                    "is_simulated": True,

                    "model_name": "Random Forest",

                    "ml_detected": ml_alert,

                    "rule_detected": rule_alert,

                    "detection_sources": detection_sources,

                    "matched_rules": matched_rules
                }

                alert_result = await alerts_collection.insert_one(
                    alert_record
                )

                alert_id = str(alert_result.inserted_id)

            # 7. ADD RESULT

            results.append({
                "event_id": event_id,
                "prediction_id": prediction_id,
                "scenario": request.scenario,
                "classification": prediction["classification"],
                "confidence": prediction["confidence"],
                "attack_probability": probability,
                "ml_detected": ml_alert,
                "rule_detected": rule_alert,
                "matched_rules": matched_rules,
                "detection_sources": detection_sources,
                "alert_generated": alert_generated,
                "alert_id": alert_id,
                "severity": combined_severity,
                "is_simulated": True
            })

        # 8. FINAL SUMMARY

        return {
            "message": "Hybrid simulation completed successfully",

            "scenario": request.scenario,

            "total_generated": len(results),

            "total_attacks_classified": sum(
                item["classification"] == "Attack"
                for item in results
            ),

            "total_ml_detections": sum(
                item["ml_detected"]
                for item in results
            ),

            "total_rule_detections": sum(
                item["rule_detected"]
                for item in results
            ),

            "total_alerts_generated": sum(
                item["alert_generated"]
                for item in results
            ),

            "results": results
        }

    except ValueError as error:

        raise HTTPException(
            status_code=422,
            detail=str(error)
        )

    except Exception as error:

        import traceback
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=f"Hybrid simulation failed: {str(error)}"
        )
