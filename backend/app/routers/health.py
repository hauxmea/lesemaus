from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter(tags=["Betrieb"])


class HealthResponse(BaseModel):
    status: Literal["ok"]


@router.get("/health", summary="Erreichbarkeit der API prüfen")
async def health() -> HealthResponse:
    return HealthResponse(status="ok")
