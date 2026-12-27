from pydantic import BaseModel, Field
from typing import Literal
from services.company.type import CompaniesListResponse
from services.inventory.type import InventoryListResponse


class ChatSupportRequest(BaseModel):
   prompt: str

class ChatSupportInventoryResponse(BaseModel):
    type: Literal["inventory_list"] = "inventory_list"
    data: InventoryListResponse

class ChatSupportCompanyResponse(BaseModel):
    type: Literal["company_list"] = "company_list"
    data: CompaniesListResponse

class ChatSupportTextResponse(BaseModel):
    type: Literal["text"] = "text"
    data: str

class ChatSupportNoToolsResponse(BaseModel):
    type: Literal["no_tools_available"] = "no_tools_available"
    data: str

class ChatSupportResponse(BaseModel):
    type: Literal["inventory_list", "company_list", "text", "no_tools_available"]
    data: (
        InventoryListResponse
        | CompaniesListResponse
        | ChatSupportCompanyResponse
        | ChatSupportNoToolsResponse
        | str
        | None
    )