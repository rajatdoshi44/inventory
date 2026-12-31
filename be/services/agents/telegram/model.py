import os

import requests
from google import genai
from google.genai import types
from dotenv import load_dotenv
from sqlalchemy import or_

from shared.db.database import SessionLocal
from shared.db.inventory_model import Inventory

load_dotenv()


def fetch_product_with_text_model(products: list[str]) -> list[dict[str, int | float | str | None]]:
    """Search inventory by one or more product names."""
    if not products:
        return []

    filters = [Inventory.product_name.ilike(f"%{product}%") for product in products]
    with SessionLocal() as db:
        rows = db.query(Inventory).filter(or_(*filters)).all()

    return [
        {
            "product_id": row.product_id,
            "product_name": row.product_name,
            "product_description": row.product_description,
            "product_price": row.product_price,
            "product_quantity": row.product_quantity,
            "product_model": row.product_model,
            "currency": row.currency,
            "company_id": row.company_id,
        }
        for row in rows
    ]


def extract_content_from_image(file_id: str) -> str:
    """Download a Telegram photo and extract its visible product information."""
    bot_token = os.getenv("TELEGRAM_BOT_TOKEN")
    if not bot_token:
        raise RuntimeError("TELEGRAM_BOT_TOKEN must be set.")

    file_info_response = requests.get(
        f"https://api.telegram.org/bot{bot_token}/getFile",
        params={"file_id": file_id},
        timeout=15,
    )
    file_info_response.raise_for_status()
    file_info = file_info_response.json()
    file_path = file_info.get("result", {}).get("file_path")
    if not file_info.get("ok") or not file_path:
        raise RuntimeError(
            f"Telegram could not resolve photo file_id {file_id!r}: "
            f"{file_info.get('description', 'missing file_path')}"
        )

    image_response = requests.get(
        f"https://api.telegram.org/file/bot{bot_token}/{file_path}",
        timeout=30,
    )
    image_response.raise_for_status()
    mime_type = image_response.headers.get("content-type", "image/jpeg").split(";")[0]
    if not mime_type.startswith("image/"):
        raise RuntimeError(f"Telegram photo download returned {mime_type!r}, not an image.")

    response = genai.Client().models.generate_content(
        model="gemini-2.5-flash",
        contents=[
            "Read the visible product name, model, or other identifying text in "
            "this image. Return only the extracted text. If no product details "
            "are visible, say that none are readable.",
            types.Part.from_bytes(data=image_response.content, mime_type=mime_type),
        ],
    )
    if not response.text:
        raise RuntimeError("The image model returned no extracted text.")
    return response.text

def send_product_list_to_user_for_confirmation():
    pass

def send_message_product_is_unavailable_or_low_stock():
    pass

def excute_order():
    pass
