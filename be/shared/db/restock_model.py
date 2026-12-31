from shared.db.database import Base
from sqlalchemy import (
    Column,
    ForeignKey,
    Integer,
    String,
    Float,
    JSON,
    ARRAY,
    DateTime,
    func,
    Index,
    text,
    func,
    Enum
)
import enum


class ReportStatus(str, enum.Enum):
    PENDING_APPROVAL = "PENDING_APPROVAL"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"
    EXECUTED = "EXECUTED"
    FAILED = "FAILED"


class RestockReport(Base):
    __tablename__ = "RESTOCK_REPORTS"

    restock_report_id = Column(Integer, primary_key=True, index=True)
    restock_report_name = Column(String, nullable=True)
    # List of product id
    restock = Column(ARRAY(JSON), nullable=False)
    report_status = Column(
        Enum(ReportStatus, name="report_status_enum"),
        default=ReportStatus.PENDING_APPROVAL,
        nullable=False,
        index=True,
    )
    user_created_at = Column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
