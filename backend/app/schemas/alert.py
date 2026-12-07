
from pydantic import BaseModel, Field
from typing import Literal


class AlertStatusUpdate(BaseModel):
    status: Literal[
        "OPEN",
        "ACKNOWLEDGED",
        "INVESTIGATING",
        "RESOLVED"
    ] = Field(
        ...,
        description="New status of the security alert"
    )
