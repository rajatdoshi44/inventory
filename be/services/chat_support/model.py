import logging
from unittest import result
from services.inventory.type import InventoryListRequest
from google.genai import types
from google.genai.errors import APIError
from shared.llm.model import  llm_model_tool_call
from google.genai import types
from services.inventory.model import list_inventory_model
from contextvars import ContextVar
from services.chat_support.constant import system_instruction
from shared.api.response import APIResponse
from services.chat_support.type import ChatSupportResponse

logger = logging.getLogger(__name__)
db_context: ContextVar = ContextVar("db_context")

def chat_support_model(payload, db):
    token = None
    try:
        token = db_context.set(db)
        config = types.GenerateContentConfig(
            temperature=0.2,
            max_output_tokens=1024,
            tools=[get_inventory_result],
            system_instruction=system_instruction,
            # अगर response.text खाली आए तो response_mime_type हटाकर देखें
            response_mime_type="application/json",
            response_schema=APIResponse[ChatSupportResponse]
        )
        try:
            response = llm_model_tool_call(
                model="gemini-3.5-flash-lite",
                config=config,
                contents=payload.prompt,
            )
            print("LLM response:", response.parsed)
        except APIError as error:
            if error.code != 503:
                raise
            logger.warning(
                "Gemini model gemini-3.5-flash-lite is unavailable; "
                "retrying with gemini-3.5-flash-lite"
            )
            response = llm_model_tool_call(
                model="gemini-3.5-flash-lite",
                config=config,
                contents=payload.prompt,
            )
        # print("LLM response:", response)
        return response.parsed
    except Exception as erro:
        print("Error:", erro)
        raise
    finally:
        if token is not None:
            db_context.reset(token)



def get_inventory_result(search_query: str):
    db = db_context.get()
    payload: InventoryListRequest = InventoryListRequest(search_query=search_query, limit=1, page=1)
    response = list_inventory_model(payload, db)
    if response.status != 200:
        logger.error(f"Error fetching inventory: {response.msg}")
        return response
    else:
        data = response.data
        result = ChatSupportResponse(type="inventory_list", data=data)
        return APIResponse(status=200, msg="Inventory fetched successfully", data=result)

