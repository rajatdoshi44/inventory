from fastapi import FastAPI

from services.inventory.router import router
from shared.logs.main import setup_logger

setup_logger()

app = FastAPI(title="Inventory Service", version="1.0.0")
app.include_router(router, prefix="/inventory")