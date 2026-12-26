SUCCESS_MESSAGE = {"inventory_list": "Inventory list retrieved successfully"}
ERROR_MESSAGE = {"inventory_by_id": "Inventory item not found"}

UPLOAD_INVENTORY_BY_PRODUCT_LIST =[
    "text/csv",
    "application/vnd.ms-excel",  # Windows/Excel कई बार CSV के लिए यही भेजता है
    "text/plain",
];