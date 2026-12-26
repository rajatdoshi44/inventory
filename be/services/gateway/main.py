from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from services.gateway.route import router
from services.gateway.constant import ALLOWED_ORIGINS
from shared.logs.main import setup_logger

setup_logger()

app = FastAPI(title="Gateway Service", description="Gateway Service for Inventory Management System", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(router)
