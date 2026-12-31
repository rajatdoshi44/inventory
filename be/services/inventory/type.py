from pydantic import BaseModel,ConfigDict


class CreateInventoryRequest(BaseModel):
    product_name: str
    product_description : str
    product_price : float
    product_quantity :int
    product_model : str
    currency : str
    company_id : int

class CreateInventoryResponse(BaseModel):
    product_id: int
    product_name: str
    product_description : str
    product_price : float
    product_quantity :int
    product_model : str
    currency : str
    company_id : int
    cosine_distance: float | None = None


# Inventory List
class InventoryListRequest(BaseModel):
    search_query: str
    page: int
    limit: int  

class Inventory(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    product_id: int
    product_name: str
    product_description : str
    product_price : float
    product_quantity :int
    product_model : str
    currency : str
    company_id : int

class InventoryListResponse(BaseModel):
    total_records: int
    data: list[Inventory]

class InventoryByIdRequest(BaseModel):
    product_id: int

class InventoryByIdResponse(Inventory):
    pass