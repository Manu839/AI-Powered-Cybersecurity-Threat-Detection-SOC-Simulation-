
from pydantic import BaseModel, Field
from typing import Any, Optional


class PredictionRequest(BaseModel):

    features: dict[str, Any] = Field(
        ...,
        description="Network traffic features required by the ML model"
    )

    source_ip: Optional[str] = None
    destination_ip: Optional[str] = None

    is_simulated: bool = True


class PredictionResponse(BaseModel):

    prediction: int
    classification: str
    confidence: float
    attack_probability: float

    alert_generated: bool = False
    alert_id: Optional[str] = None
    alert_severity: Optional[str] = None

    message: str
