from fastapi import FastAPI
from services.chat_support.routes import router
from shared.logs.main import setup_logger

setup_logger()

app = FastAPI(title="Chat Support Service", version="1.0.0")
app.include_router(router)
