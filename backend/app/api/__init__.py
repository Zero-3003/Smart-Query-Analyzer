from fastapi import APIRouter
from app.api.auth import router as auth_router
from app.api.query import router as query_router
from app.api.history import router as history_router
from app.api.report import router as report_router
from app.api.normalize import router as normalize_router
from app.api.analytics import router as analytics_router

api_router = APIRouter()
api_router.include_router(auth_router)
api_router.include_router(query_router)
api_router.include_router(history_router)
api_router.include_router(report_router)
api_router.include_router(normalize_router)
api_router.include_router(analytics_router)

__all__ = ["api_router"]
