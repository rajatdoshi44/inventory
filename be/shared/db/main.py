import argparse

from shared.db.database import engine
from shared.db.inventory_model import Inventory
from shared.db.company_model import Company
from shared.db.users_model import User
from shared.db.restock_model import RestockReport

def create_tables() -> None:
    Inventory.metadata.create_all(bind=engine)
    Company.metadata.create_all(bind=engine)
    User.metadata.create_all(bind=engine)
    RestockReport.metadata.create_all(bind= engine)


def drop_tables() -> None:
    Company.metadata.drop_all(bind=engine)
    Inventory.metadata.drop_all(bind=engine)
    User.metadata.drop_all(bind=engine)
    RestockReport.metadata.drop_all(bind=engine)


def main() -> None:
    parser = argparse.ArgumentParser(description="Create or drop database tables.")
    parser.add_argument(
        "action",
        nargs="?",
        choices=("create", "drop"),
        default="create",
    )
    action = parser.parse_args().action

    if action == "drop":
        drop_tables()
    else:
        create_tables()


if __name__ == "__main__":
    main()