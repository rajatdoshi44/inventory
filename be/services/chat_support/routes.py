from fastapi import APIRouter, Depends
from services.chat_support.model import chat_support_model
from shared.api.response import APIResponse
from services.chat_support.type import ChatSupportRequest, ChatSupportResponse
from shared.db.database import get_db

router = APIRouter()

@router.post("/chat-support", tags=["Chat Support"])
def chat_support_router(payload: ChatSupportRequest, db=Depends(get_db)):
    return chat_support_model(payload, db)

@router.get("/health")
def health_check():
    return {"status": "healthy"}