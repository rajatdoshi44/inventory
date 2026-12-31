from shared.db.database import SessionLocal, get_db
from shared.db.restock_model import RestockReport
from shared.db.company_model import Company
from shared.db.inventory_model import Inventory
from sqlalchemy import or_, select
import json
from services.inventory.type import Inventory as InventorySchema
from services.company.type import Companies as CompanySchema
from datetime import date
from shared.db.restock_model import ReportStatus
import os
import requests
from dotenv import load_dotenv

load_dotenv()

def low_stock_reminder_model():
    low_stock =find_limited_stock()
    if(len(low_stock)>0):
        report_id = create_stock_request_model(low_stock)
        send_telegram_approval_request(report_id, low_stock)

def find_limited_stock():
    try:
        db = next(get_db())
        response = (
            db.query(Inventory, Company)
            .where(or_(Inventory.product_quantity < 26))
            .join(Company, Company.company_id == Inventory.company_id)
            .all()
        )

        low_stock = []
        for low_stock_product in response:
            inventory_data = low_stock_product[0]
            company_data = low_stock_product[1]
            parsed_inventory = InventorySchema.model_validate(inventory_data).model_dump()
            parsed_company = CompanySchema.model_validate(company_data).model_dump()
            combine_tables = {**parsed_inventory, **parsed_company}
            low_stock.append(combine_tables)

        return low_stock;

    except Exception as error:
        print(f"Error at find limited stock: {str(error)}")
        return [];


def create_stock_request_model(low_stock):
    today_date = date.today()
    request_record = RestockReport(
        restock_report_name=today_date.isoformat(),
        restock=low_stock,
        report_status=ReportStatus.PENDING_APPROVAL,
    )
    with SessionLocal.begin() as db:
        db.add(request_record)
        db.flush()
        report_id = request_record.restock_report_id
    return report_id


def send_telegram_approval_request(report_id: int, low_stock_list: list):
    bot_token = os.getenv("TELEGRAM_BOT_TOKEN")
    chat_id = os.getenv("TELEGRAM_CHAT_ID")
    if not bot_token or not chat_id:
        raise RuntimeError(
            "Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in the environment or be/.env."
        )
    url = f"https://api.telegram.org/bot{bot_token}/sendMessage"

    item_lines = "\n".join(
        [f"- {item['product_name']} (Qty: {item.get('product_quantity', 'N/A')})" for item in low_stock_list[:10]]
    )
    text = (
        f"Low Stock Restock Report #{report_id}\n\n"
        f"{item_lines}\n\n"
        f"Total items: {len(low_stock_list)}\n"
        f"Please approve or reject this request:"
    )

    payload = {
        "chat_id": chat_id,
        "text": text,
        "reply_markup": {
            "inline_keyboard": [
                [
                    {"text": "✅ Approve", "callback_data": f"approve:{report_id}"},
                    {"text": "❌ Reject", "callback_data": f"reject:{report_id}"},
                ]
            ]
        },
    }

    response = requests.post(url, json=payload, timeout=10)
    try:
        result = response.json()
    except ValueError as error:
        response.raise_for_status()
        raise RuntimeError("Telegram returned an invalid JSON response.") from error

    if not response.ok or not isinstance(result, dict) or not result.get("ok"):
        description = (
            result.get("description", response.text)
            if isinstance(result, dict)
            else response.text
        )
        raise RuntimeError(
            f"Telegram API error ({response.status_code}): {description}"
        )
    return result
