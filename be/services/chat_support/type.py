from pydantic import BaseModel, Field
from typing import Literal
from services.company.type import CompaniesListResponse
from services.inventory.type import InventoryListResponse
from services.users.type import UserRead

class ChatSupportRequest(BaseModel):
   prompt: str

class ChatSupportInventoryResponse(BaseModel):
    type: Literal["inventory_list"] = "inventory_list"
    data: InventoryListResponse

class ChatSupportCompanyResponse(BaseModel):
    type: Literal["company_list"] = "company_list"
    data: CompaniesListResponse

class ChatSupportUserResponse(BaseModel):
    type: Literal["user_list"] = "user_list"
    data: list[UserRead]

class ChatSupportTextResponse(BaseModel):
    type: Literal["text"] = "text"
    data: str

class ChatSupportNoToolsResponse(BaseModel):
    type: Literal["no_tools_available"] = "no_tools_available"
    data: str

class ChatSupportResponse(BaseModel):
    type: Literal["inventory_list", "company_list", "user_list", "text", "no_tools_available"]
    data: (
        InventoryListResponse
        | CompaniesListResponse
        | ChatSupportCompanyResponse
        | ChatSupportUserResponse
        | ChatSupportNoToolsResponse
        | str
        | None
    )