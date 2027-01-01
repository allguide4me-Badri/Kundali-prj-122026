from dataclasses import dataclass
from datetime import datetime
from enum import StrEnum
from typing import Protocol


class Ayanamsa(StrEnum):
    LAHIRI = "lahiri"
    RAMAN = "raman"
    KRISHNAMURTI = "krishnamurti"


class NodeMode(StrEnum):
    MEAN = "mean"
    TRUE = "true"


@dataclass(frozen=True)
class RawPosition:
    name: str
    longitude: float
    latitude: float
    distance_au: float
    speed: float


@dataclass(frozen=True)
class Sky:
    julian_day_ut: float
    ayanamsa_degrees: float
    ascendant: float
    positions: tuple[RawPosition, ...]
    engine_version: str


@dataclass(frozen=True)
class EngineMetadata:
    name: str
    version: str
    sources: tuple[str, ...]


class EphemerisProvider(Protocol):
    """Astronomy boundary; longitudes/speeds are degrees and degrees per day.

    ``calculate`` supplies sidereal positions (including both lunar nodes),
    latitude, distance, speed, ascendant and ayanamsa. Implementations must
    reject unsupported requests rather than silently substitute a model.
    """

    @property
    def metadata(self) -> EngineMetadata: ...

    def calculate(self, instant: datetime, latitude: float, longitude: float,
                  ayanamsa: Ayanamsa, nodes: NodeMode) -> Sky: ...

    def solar_event(self, after: datetime, latitude: float, longitude: float,
                    setting: bool = False) -> datetime | None: ...

    def luminaries_at(self, instant: datetime, ayanamsa: Ayanamsa) -> tuple[float, float]: ...

    def saturn_at(self, instant: datetime, ayanamsa: Ayanamsa) -> tuple[float, float]: ...


# Compatibility for existing callers of the original, narrower protocol.
Ephemeris = EphemerisProvider
