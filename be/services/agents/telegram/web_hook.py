from fastapi import APIRouter, Request
from services.agents.telegram.work_flow import telegram_workflow
router = APIRouter()

@router.post("/telegram/web-hook")
async def telegram_web_hook(request: Request):
     data = await request.json()
     return await telegram_workflow(data)
     

@router.get("/health")
def health():
    return {"status":"Healthy"}

