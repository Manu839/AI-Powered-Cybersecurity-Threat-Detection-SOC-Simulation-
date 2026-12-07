
from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, HTTPException, Query

from backend.app.schemas.prediction import (
    PredictionRequest,
    PredictionResponse
)

from bson import ObjectId
from bson.errors import InvalidId

from backend.app.schemas.alert import AlertStatusUpdate

from backend.app.services.ml_service import (
    predict_network_traffic
)
from uuid import uuid4

from backend.app.database import (
    predictions_collection,
    alerts_collection
)


router = APIRouter(
    prefix="/api/detection",
    tags=["AI Threat Detection"]
)


# ==========================================
# ALERT CONFIGURATION
# ==========================================

ALERT_THRESHOLD = 0.70


def get_alert_severity(attack_probability: float):

    if attack_probability >= 0.95:
        return "CRITICAL"

    elif attack_probability >= 0.85:
        return "HIGH"

    elif attack_probability >= 0.70:
        return "MEDIUM"

    return None


# ==========================================
# ML PREDICTION + AUTOMATIC ALERT GENERATION
# ==========================================

@router.post(
    "/predict",
    response_model=PredictionResponse
)
async def predict_traffic(request: PredictionRequest):

    try:

        # 1. Run ML prediction
        result = predict_network_traffic(
            request.features
        )

        timestamp = datetime.now(timezone.utc)

        # 2. Generate a unique prediction ID
        prediction_id = str(uuid4())

        # 3. Prepare prediction record
        prediction_record = {
            **result,
            "prediction_id": prediction_id,
            "timestamp": timestamp,
            "is_simulated": request.is_simulated,
            "model_name": "Random Forest",
            "model_version": "1.0",
            "source_ip": request.source_ip,
            "destination_ip": request.destination_ip
        }

        # 4. Store prediction in MongoDB
        await predictions_collection.insert_one(
            prediction_record
        )

        # 5. Determine whether an alert is required
        attack_probability = result["attack_probability"]

        severity = get_alert_severity(
            attack_probability
        )

        alert_generated = False
        alert_id = None

        # 6. Generate alert when threshold is reached
        if (
            result["prediction"] == 1
            and attack_probability >= ALERT_THRESHOLD
        ):

            alert_record = {
                "alert_id": str(uuid4()),
                "title": "Potential Malicious Network Traffic Detected",

                "alert_type": "ML_DETECTED_ATTACK",

                "description": (
                    "The Random Forest model identified "
                    "potentially malicious network traffic."
                ),

                "severity": severity,

                "classification": result["classification"],

                "attack_probability": attack_probability,

                "confidence": result["confidence"],

                "prediction_id": prediction_id,

                "source_ip": request.source_ip,

                "destination_ip": request.destination_ip,

                "timestamp": timestamp,

                "status": "OPEN",

                "is_simulated": request.is_simulated,

                "model_name": "Random Forest"
            }

            alert_result = await alerts_collection.insert_one(
                alert_record
            )

            alert_id = str(alert_result.inserted_id)

            alert_generated = True

        # 7. Prepare API response
        if alert_generated:

            message = (
                f"{severity} alert generated and saved successfully."
            )

        else:

            message = (
                "Prediction completed. No security alert generated."
            )

        return {
            **result,
            "alert_generated": alert_generated,
            "alert_id": alert_id,
            "alert_severity": severity if alert_generated else None,
            "message": message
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
            detail=f"Detection failed: {str(error)}"
        )


# ==========================================
# GET SECURITY ALERTS WITH FILTERS
# ==========================================

@router.get("/alerts")
async def get_security_alerts(
    limit: int = Query(default=50, ge=1, le=100),

    severity: str | None = Query(
        default=None,
        pattern="^(CRITICAL|HIGH|MEDIUM|LOW)$"
    ),

    status: str | None = Query(
        default=None,
        pattern="^(OPEN|ACKNOWLEDGED|INVESTIGATING|RESOLVED)$"
    ),

    is_simulated: bool | None = Query(default=None)
):

    try:

        # 1. Build MongoDB filter dynamically
        filters = {}

        if severity is not None:
            filters["severity"] = severity

        if status is not None:
            filters["status"] = status

        if is_simulated is not None:
            filters["is_simulated"] = is_simulated

        # 2. Count matching alerts
        total = await alerts_collection.count_documents(filters)

        # 3. Retrieve filtered alerts
        cursor = (
            alerts_collection
            .find(filters)
            .sort("timestamp", -1)
            .limit(limit)
        )

        alerts = await cursor.to_list(length=limit)

        # 4. Convert MongoDB values into JSON-compatible values
        for alert in alerts:

            alert["id"] = str(alert.pop("_id"))

            if isinstance(alert.get("timestamp"), datetime):
                alert["timestamp"] = (
                    alert["timestamp"].isoformat()
                )

            if isinstance(alert.get("updated_at"), datetime):
                alert["updated_at"] = (
                    alert["updated_at"].isoformat()
                )

        # 5. Return results
        return {
            "total": total,
            "returned": len(alerts),
            "filters_applied": {
                "severity": severity,
                "status": status,
                "is_simulated": is_simulated
            },
            "alerts": alerts
        }

    except Exception as error:

        import traceback
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve alerts: {str(error)}"
        )


# ==========================================
# UPDATE SECURITY ALERT STATUS
# ==========================================

@router.patch("/alerts/{alert_id}/status")
async def update_alert_status(
    alert_id: str,
    request: AlertStatusUpdate
):

    try:

        # 1. Validate MongoDB ObjectId
        try:
            object_id = ObjectId(alert_id)

        except InvalidId:
            raise HTTPException(
                status_code=400,
                detail="Invalid alert ID format."
            )

        # 2. Check whether alert exists
        existing_alert = await alerts_collection.find_one(
            {"_id": object_id}
        )

        if not existing_alert:
            raise HTTPException(
                status_code=404,
                detail="Security alert not found."
            )

        # 3. Update alert status
        await alerts_collection.update_one(
            {"_id": object_id},
            {
                "$set": {
                    "status": request.status,
                    "updated_at": datetime.now(timezone.utc)
                }
            }
        )

        # 4. Retrieve updated alert
        updated_alert = await alerts_collection.find_one(
            {"_id": object_id}
        )

        # 5. Convert MongoDB fields for JSON response
        updated_alert["id"] = str(updated_alert.pop("_id"))

        if isinstance(updated_alert.get("timestamp"), datetime):
            updated_alert["timestamp"] = (
                updated_alert["timestamp"].isoformat()
            )

        if isinstance(updated_alert.get("updated_at"), datetime):
            updated_alert["updated_at"] = (
                updated_alert["updated_at"].isoformat()
            )

        return {
            "message": "Alert status updated successfully.",
            "alert": updated_alert
        }

    except HTTPException:
        raise

    except Exception as error:

        import traceback
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=f"Failed to update alert: {str(error)}"
        )



# ==========================================
# SECURITY ALERT STATISTICS
# ==========================================

@router.get("/statistics")
async def get_alert_statistics():

    try:

        # 1. Total alerts
        total_alerts = await alerts_collection.count_documents({})

        # 2. Alert status statistics
        open_alerts = await alerts_collection.count_documents({
            "status": "OPEN"
        })

        acknowledged_alerts = await alerts_collection.count_documents({
            "status": "ACKNOWLEDGED"
        })

        investigating_alerts = await alerts_collection.count_documents({
            "status": "INVESTIGATING"
        })

        resolved_alerts = await alerts_collection.count_documents({
            "status": "RESOLVED"
        })

        # 3. Alert severity statistics
        critical_alerts = await alerts_collection.count_documents({
            "severity": "CRITICAL"
        })

        high_alerts = await alerts_collection.count_documents({
            "severity": "HIGH"
        })

        medium_alerts = await alerts_collection.count_documents({
            "severity": "MEDIUM"
        })

        low_alerts = await alerts_collection.count_documents({
            "severity": "LOW"
        })

        # 4. Simulated alerts
        simulated_alerts = await alerts_collection.count_documents({
            "is_simulated": True
        })

        # 5. Return dashboard statistics
        return {
            "total_alerts": total_alerts,

            "status_breakdown": {
                "open": open_alerts,
                "acknowledged": acknowledged_alerts,
                "investigating": investigating_alerts,
                "resolved": resolved_alerts
            },

            "severity_breakdown": {
                "critical": critical_alerts,
                "high": high_alerts,
                "medium": medium_alerts,
                "low": low_alerts
            },

            "simulated_alerts": simulated_alerts,

            "active_alerts": (
                open_alerts
                + acknowledged_alerts
                + investigating_alerts
            )
        }

    except Exception as error:

        import traceback
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve alert statistics: {str(error)}"
        )



# ==========================================
# GET ML PREDICTION HISTORY
# ==========================================

@router.get("/predictions")
async def get_prediction_history(
    limit: int = Query(default=50, ge=1, le=100),

    classification: str | None = Query(
        default=None,
        pattern="^(Attack|Normal)$"
    ),

    is_simulated: bool | None = Query(default=None)
):

    try:

        # 1. Build MongoDB filters
        filters = {}

        if classification is not None:
            filters["classification"] = classification

        if is_simulated is not None:
            filters["is_simulated"] = is_simulated

        # 2. Count matching predictions
        total = await predictions_collection.count_documents(
            filters
        )

        # 3. Retrieve predictions, newest first
        cursor = (
            predictions_collection
            .find(filters)
            .sort("timestamp", -1)
            .limit(limit)
        )

        predictions = await cursor.to_list(length=limit)

        # 4. Convert MongoDB fields into JSON-compatible values
        for prediction in predictions:

            prediction["id"] = str(prediction.pop("_id"))

            if isinstance(prediction.get("timestamp"), datetime):
                prediction["timestamp"] = (
                    prediction["timestamp"].isoformat()
                )

        # 5. Return prediction history
        return {
            "total": total,
            "returned": len(predictions),

            "filters_applied": {
                "classification": classification,
                "is_simulated": is_simulated
            },

            "predictions": predictions
        }

    except Exception as error:

        import traceback
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve prediction history: {str(error)}"
        )
