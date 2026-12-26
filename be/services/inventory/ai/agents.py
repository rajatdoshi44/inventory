from google.adk.agents import Agent

from sqlalchemy import select

from shared.db.company_model import Company
from shared.db.database import SessionLocal
from shared.db.inventory_model import Inventory

LOW_STOCK_THRESHOLD = 10


def check_low_stock_products() -> dict[str, int | list[dict[str, int | str | None]]]:
    """Return all products with 10 or fewer units in stock."""
    statement = (
        select(
            Inventory.product_id,
            Inventory.product_name,
            Inventory.product_model,
            Inventory.product_quantity,
            Inventory.company_id,
            Company.company_name,
        )
        .join(Company, Inventory.company_id == Company.company_id)
        .where(Inventory.product_quantity <= LOW_STOCK_THRESHOLD)
        .order_by(Inventory.product_quantity, Inventory.product_name)
    )

    with SessionLocal() as db:
        rows = db.execute(statement).all()

    products = [
        {
            "product_id": row.product_id,
            "product_name": row.product_name,
            "product_model": row.product_model,
            "product_quantity": row.product_quantity,
            "company_id": row.company_id,
            "company_name": row.company_name,
        }
        for row in rows
    ]
    return {
        "threshold": LOW_STOCK_THRESHOLD,
        "low_stock_count": len(products),
        "products": products,
    }


root_agent = Agent(
    name="low_stock_agent",
    model="gemini-2.5-flash",
    description="Finds low-stock products and prepares an order inquiry email draft.",
    instruction=(
        "Check all companies for products with 10 or fewer units in stock by "
        "calling the check_low_stock_products tool. First, report the total "
        "number found and each product's name, model, quantity, and company. "
        "Use only details returned by the tool. If no products are returned, "
        "clearly say that no products are currently low in stock and do not "
        "prepare an email draft. If low-stock products are found, next show an "
        "email draft in the chat with To: [recipient email], a clear low-stock "
        "subject, and the product names, models, quantities, and companies in "
        "its body. Ask whether the user wants to place an order and request "
        "the recipient and desired order quantities. Do not invent prices, "
        "suppliers, or order quantities. Never send an email or claim it was "
        "sent; this agent only prepares a draft for the user to review."
    ),
    tools=[check_low_stock_products],
)