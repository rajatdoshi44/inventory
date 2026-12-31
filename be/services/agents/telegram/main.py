from fastapi import FastAPI
from services.agents.telegram.web_hook import router

app = FastAPI(title="Telegram Web Hook")
app.include_router(router)
