from datetime import date, datetime
from typing import Annotated
from pydantic import BaseModel, ConfigDict, Field
from app.domain.models import Ayanamsa, NodeMode


class PositionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", json_schema_extra={"example": {
        "local_datetime": "1990-01-01T12:00:00", "timezone": "Asia/Kolkata",
        "latitude": 28.6139, "longitude": 77.209, "ayanamsa": "lahiri", "nodes": "mean"}})
    local_datetime: datetime
    timezone: str = Field(min_length=1, max_length=100)
    latitude: float = Field(gt=-90, lt=90, allow_inf_nan=False)
    longitude: float = Field(ge=-180, le=180, allow_inf_nan=False)
    fold: Annotated[int, Field(ge=0, le=1)] | None = None
    ayanamsa: Ayanamsa = Ayanamsa.LAHIRI
    nodes: NodeMode = NodeMode.MEAN


class InsightsRequest(PositionRequest):
    as_of: date = Field(ge=date(1213, 1, 1), le=date(2358, 12, 31))
    manglik_include_second: bool = True
