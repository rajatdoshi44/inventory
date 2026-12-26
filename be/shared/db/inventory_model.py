from shared.db.database import Base
from sqlalchemy import Column, ForeignKey, Integer, String, Float, JSON, ARRAY, DateTime, func, Index,text
from pgvector.sqlalchemy import Vector
from sqlalchemy.orm import relationship

class Inventory(Base):
    __tablename__ = "INVENTORY"

    product_id = Column(Integer, primary_key=True, index=True)
    product_name = Column(String, nullable=False)
    product_description = Column(String, nullable=True)
    product_price = Column(Float, nullable=False)
    product_quantity = Column(Integer, nullable=False)
    product_model = Column(String, nullable=True)
    currency = Column(String, nullable=False)
    company_id = Column(Integer, ForeignKey("COMPANY.company_id"), nullable=False)
    embedding = Column(Vector(768), nullable=True)  # Assuming embedding is a float; adjust type as needed


    company = relationship("Company", back_populates="inventories")

    # Partial Functional Unique Index
    __table_args__ = (
        Index(
            "uq_company_product_model",
            "company_id",
            func.upper(func.trim(product_model)),
            unique=True,
            postgresql_where=text(
                "product_model IS NOT NULL AND TRIM(product_model) <> ''"
            ),
        ),
    )


class RestockReport(Base):
    __tablename__ = "RESTOCK_REPORTS"

    restock_report_id = Column(Integer, primary_key=True, index=True)
    restock_report_name = Column(String, nullable=True)
    # List of product id
    restock = Column(ARRAY(JSON), nullable=False)
    report_status = Column(String, nullable=False)
    user_created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

