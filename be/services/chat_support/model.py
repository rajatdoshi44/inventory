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
from services.chat_support.type import (
    ChatSupportResponse,
    ChatSupportNoToolsResponse,
    ChatSupportInventoryResponse,
    ChatSupportUserResponse,
)
from services.company.model import get_companies_list_model
from services.company.type import CompaniesListRequest
from services.users.model import list_users
from services.users.type import UserRead

logger = logging.getLogger(__name__)
db_context: ContextVar = ContextVar("db_context")

def chat_support_model(payload, db):
    token = None
    try:
        token = db_context.set(db)
        config = types.GenerateContentConfig(
            temperature=0.2,
            max_output_tokens=1024,
            tools=[get_inventory_result, get_company_details,get_user_details, no_tools_available],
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



def get_inventory_result(search_query: str) -> APIResponse[ChatSupportInventoryResponse]:
    """Search inventory for a product or related query.

    The lookup returns at most one matching record and includes the total
    number of matches in its response.

    Args:
        search_query: Product name or descriptive terms to search for.

    Returns:
        An API response containing inventory results, or the inventory
        model's error response.
    """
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

def no_tools_available(search_query: str)-> APIResponse[ChatSupportNoToolsResponse]:
    result = ChatSupportNoToolsResponse(type="no_tools_available", data='No tools available to fetch the requested information.')
    return APIResponse(status=200, msg="No tools available", data=result)

def get_company_details(search_query: str):
    db = db_context.get()
    """Search for a company and return its profile details.

    Use this for requests about a company's address, contact information,
    tax identifiers, or other profile fields. Search by company name or
    description; the returned profile includes the requested details.

    Args:
        search_query: Company name or description keyword, such as "Havells".
    """
    try:
        db = db_context.get()
        payload = CompaniesListRequest(
            search_query=search_query,
            limit=1,
            page_number=1,
        )
        response = get_companies_list_model(payload, db)
        if response.status != 200:
            logger.error(f"Error fetching company details: {response.msg}")
            return response
        else:
            data = response.data
            result = ChatSupportResponse(type="company_list", data=data)
            return APIResponse(status=200, msg="Company details fetched successfully", data=result)
    except Exception as e:
        logger.error(f"Exception occurred while fetching company details: {str(e)}")
        return APIResponse(status=500, msg=f"Failed to fetch company details: {str(e)}", data=f"Failed to fetch company details: {str(e)}")

def get_user_details(search_query: str) -> APIResponse[ChatSupportResponse]:
    """Search for a user and return their profile details.

    Use this for requests about a user's address, contact information,
    or other profile fields. Search by user name, email, mobile number,
    or state.

    Args:
        search_query: A user name, email, mobile number, or state keyword.

    Returns:
        An API response containing at most one matching user's profile.
    """
    db = db_context.get()
    users = list_users(db, offset=0, limit=1, search_query=search_query)
    user_records = [UserRead.model_validate(user) for user in users]
    user_result = ChatSupportUserResponse(type="user_list", data=user_records)
    result = ChatSupportResponse(type="user_list", data=user_result)
    return APIResponse(
        status=200,
        msg="User details fetched successfully",
        data=result,
    )