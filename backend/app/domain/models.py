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


class Ephemeris(Protocol):
    def calculate(self, instant: datetime, latitude: float, longitude: float,
                  ayanamsa: Ayanamsa, nodes: NodeMode) -> Sky: ...
