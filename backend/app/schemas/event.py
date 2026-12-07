
from pydantic import BaseModel, Field, IPvAnyAddress
from datetime import datetime, timezone
from typing import Optional


class SecurityEventCreate(BaseModel):
    source_ip: str
    destination_ip: str
    event_type: str
    protocol: str = "UNKNOWN"
    source_port: Optional[int] = None
    destination_port: Optional[int] = None
    description: str
    severity: str = "INFORMATIONAL"
    is_simulated: bool = False


class SecurityEventResponse(BaseModel):
    id: str
    source_ip: str
    destination_ip: str
    event_type: str
    protocol: str
    description: str
    severity: str
    is_simulated: bool
    timestamp: datetime
