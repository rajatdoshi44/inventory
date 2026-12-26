from pydantic import BaseModel, Field
from typing import Literal, Annotated, Union
from services.inventory.type import InventoryListResponse


class ChatSupportRequest(BaseModel):
   prompt: str

class ChatSupportInventoryResponse(BaseModel):
    type: Literal["inventory_list"] = "inventory_list"
    data: InventoryListResponse

class ChatSupportTextResponse(BaseModel):
    type: Literal["text"] = "text"
    data: str


class ChatSupportResponse(BaseModel):
    type: Literal["inventory_list", "text"]
    data: InventoryListResponse| str | None