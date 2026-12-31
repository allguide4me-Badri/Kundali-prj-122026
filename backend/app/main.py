from fastapi import Depends, FastAPI, Query, Request
from app.application.places import countries, metadata, search_places
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from app.api.schemas import InsightsRequest, PositionRequest
from app.application.insights import InsightsService
from app.application.daily import DailyService
from app.application.positions import PositionService
from app.infrastructure.swiss import SwissEphemeris

app = FastAPI(title="Grahaved Calculation API", version="0.1.0",
              description="Phases 1–2: verified astronomical adapter and traditional position labels. Interpretation is not scientific prediction.")


def get_positions() -> PositionService:
    return PositionService(SwissEphemeris())


@app.exception_handler(ValueError)
async def invalid_input(request: Request, exc: ValueError):
    return JSONResponse(status_code=422, content={"error": {"code": "invalid_input", "message": str(exc)}})


@app.exception_handler(RequestValidationError)
async def validation_error(request: Request, exc: RequestValidationError):
    return JSONResponse(status_code=422, content={"error": {"code": "validation_error", "message": "Request validation failed", "details": [{"location": list(e["loc"]), "message": e["msg"]} for e in exc.errors()]}})


@app.exception_handler(RuntimeError)
async def engine_error(request: Request, exc: RuntimeError):
    return JSONResponse(status_code=503, content={"error": {"code": "ephemeris_unavailable", "message": str(exc)}})


@app.get("/api/v1/health")
def health():
    return {"status": "ok", "phase": 2}


@app.post("/api/v1/planets/positions")
def positions(request: PositionRequest, service: PositionService = Depends(get_positions)):
    return service.execute(request)


@app.post("/api/v1/charts/insights")
def insights(request: InsightsRequest):
    return InsightsService().execute(request)


@app.post("/api/v1/daily")
def daily(request: PositionRequest):
    return DailyService().execute(request)


@app.get("/api/v1/places/countries")
def place_countries():
    return {"countries": countries(), "source": metadata()}


@app.get("/api/v1/places/search")
def place_search(country: str = Query(min_length=2, max_length=2, pattern="^[A-Za-z]{2}$"),
                 q: str = Query(min_length=2, max_length=80), limit: int = Query(default=10, ge=1, le=20)):
    return {"results": search_places(country, q, limit), "source": {"provider": "GeoNames", "license": "CC BY 4.0"}}
