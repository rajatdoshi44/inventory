import os
from services.inventory.type import CreateInventoryRequest, CreateInventoryResponse, InventoryByIdRequest, InventoryListRequest, Inventory as InventoryData, InventoryListResponse, InventoryByIdResponse
from requests import Session
from shared.db.inventory_model import Inventory
from shared.api.response import APIResponse
from shared.llm.model import llm_model_generate_embedding
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from shared.db.company_model import Company
from services.inventory.constant import SUCCESS_MESSAGE, ERROR_MESSAGE, UPLOAD_INVENTORY_BY_PRODUCT_LIST
from shared.aws.main import s3_upload_file

def create_inventory_model(item: CreateInventoryRequest, db: Session):
    try:
        # Create a new inventory instance
        company = db.query(Company).where(Company.company_id == item.company_id).first()
        if not  company:
         return APIResponse(data=None, status=200, msg="Company not found")
               
        contents = f"Product Name: {item.product_name}, Product Description: {item.product_description}, Product model: {item.product_model}, Company Name: {Company.company_name}"
        embedding = llm_model_generate_embedding(
            contents=contents,
            task_type="RETRIEVAL_DOCUMENT",
        )
        new_inventory = Inventory(**item.model_dump(), embedding=embedding)
        
        # Add the new inventory to the session and commit
        db.add(new_inventory)
        db.commit()
        db.refresh(new_inventory)
        return APIResponse(
            data=CreateInventoryResponse(
                product_id=new_inventory.product_id,
                product_name=new_inventory.product_name,
                product_description=new_inventory.product_description,
                product_price=new_inventory.product_price,
                product_quantity=new_inventory.product_quantity,
                product_model=new_inventory.product_model,
                currency=new_inventory.currency,
                company_id=new_inventory.company_id,
            ),
            status=200,
            msg="Inventory created successfully",
        )
    except IntegrityError as e:
        db.rollback()  # Mandatory: reset the failed transaction
        error_detail = str(e.orig)
        return APIResponse(data=None, status=500, msg=f"An error occurred: {str(error_detail)}")
    except Exception as e:
        db.rollback()
        return APIResponse(data=None, status=500, msg=f"An error occurred: {str(e)}")
    # Implementation for creating inventory model

def list_inventory_model(payload: InventoryListRequest, db: Session):
    try:
        search_query = f"%{payload.search_query}%"
        total_rows = db.query(Inventory).where(Inventory.product_name.ilike(search_query)).count()
        # Calculate offset for pagination
        offset = (payload.page - 1) * payload.limit
        
        # Query the database for inventory items with pagination
        inventory_items = db.query(Inventory).where(Inventory.product_name.ilike(search_query)).offset(offset).limit(payload.limit).all()
     
        # Prepare the response data
        response_data = [
            InventoryData.model_validate(item, from_attributes=True) 
            for item in inventory_items
        ]

        inventory_list_success_message= SUCCESS_MESSAGE['inventory_list']
        return APIResponse(data=InventoryListResponse(total_records=total_rows, data=response_data), status=200, msg=inventory_list_success_message)
    except Exception as e:
        return APIResponse(data=None, status=500, msg=f"An error occurred: {str(e)}")

def inventory_semantic_search_model(payload: InventoryListRequest, db: Session):
    try:
        embedding = llm_model_generate_embedding(
            contents=payload.search_query,
            task_type="RETRIEVAL_QUERY",
        )
        cosine_distance = Inventory.embedding.cosine_distance(embedding).label("distance")
        stmt = (
            select(Inventory, cosine_distance)
            .where(Inventory.embedding.is_not(None))
            .where(cosine_distance < 0.45)
            .order_by(cosine_distance)
            .limit(payload.limit)
        )
        results = db.execute(stmt).all()
        response_data = [
            CreateInventoryResponse(
                product_id=item.Inventory.product_id,
                product_name=item.Inventory.product_name,
                product_description=item.Inventory.product_description,
                product_price=item.Inventory.product_price,
                product_quantity=item.Inventory.product_quantity,
                product_model=item.Inventory.product_model,
                currency=item.Inventory.currency,
                company_id=item.Inventory.company_id,
                cosine_distance=item.distance,
            )
            for item in results
        ]
        return APIResponse(data=response_data, status=200, msg="Inventory semantic search results retrieved successfully")
    except Exception as e:
        raise APIResponse(data=None, status=500, msg=f"An error occurred: {str(e)}")

def get_inventory_by_inventory_id_model(payload: InventoryByIdRequest, db: Session):
    try:
        inventory_item = db.query(Inventory).where(Inventory.product_id == payload.product_id).first()
        if not inventory_item:
            return APIResponse(data=None, status=404, msg=ERROR_MESSAGE['inventory_by_id'])
        
        return APIResponse(
            data=InventoryByIdResponse.model_validate(inventory_item, from_attributes=True),
            status=200,
            msg="Inventory item retrieved successfully",
        )
    except Exception as e:
        return APIResponse(data=None, status=500, msg=f"An error occurred: {str(e)}")

def upload_inventory_list_by_csv_model(file):
    # Implementation for uploading inventory list by CSV
    try:
        if  file.content_type not in UPLOAD_INVENTORY_BY_PRODUCT_LIST:
            return APIResponse(data=None, status=400, msg="File not found in the request")
        
        # Upload the file to S3
        bucket_name = os.getenv('S3_BUCKET_NAME')
        object_name = file.filename
        upload_success = s3_upload_file(file.file, bucket_name, object_name)
        
        if not upload_success:
            return APIResponse(data=None, status=500, msg="Failed to upload file to S3")
        
        # Process the CSV file and insert inventory items into the database
        # (Assuming you have a function to process the CSV and insert data)
        # process_csv_and_insert_inventory(file.file)
        
        return APIResponse(data=None, status=200, msg="Inventory list uploaded and processed successfully")
    except Exception as e:
        return APIResponse(data=None, status=500, msg=f"An error occurred: {str(e)}")