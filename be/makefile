.PHONY: inventory users create-tables drop-tables


gateway:
	cd "$(dir $(abspath $(lastword $(MAKEFILE_LIST))))" && uv run uvicorn services.gateway.main:app --reload --port 8000

inventory:
	cd "$(dir $(abspath $(lastword $(MAKEFILE_LIST))))" && uv run uvicorn services.inventory.main:app --reload --port 8001

users:
	cd "$(dir $(abspath $(lastword $(MAKEFILE_LIST))))" && uv run uvicorn services.users.main:app --reload --port 8003

company:
	cd "$(dir $(abspath $(lastword $(MAKEFILE_LIST))))" && uv run uvicorn services.company.main:app --reload --port 8002

chat_support:
	cd "$(dir $(abspath $(lastword $(MAKEFILE_LIST))))" && uv run uvicorn services.chat_support.main:app --reload --port 8004

agent_low_stock:
		cd "$(dir $(abspath $(lastword $(MAKEFILE_LIST))))" && uv run uvicorn services.agents.low_stock_reminder.main:app --reload --port 8005

agent_telegram_web_hook:
		cd "$(dir $(abspath $(lastword $(MAKEFILE_LIST))))" && uv run uvicorn services.agents.telegram.main:app --reload --port 8006

run-all:
	$(MAKE) inventory &
	$(MAKE) company &
	$(MAKE) users &
	$(MAKE) gateway &
	$(MAKE) chat_support &
	$(MAKE) agent_telegram_web_hook &
	
stop-all:
	@pids=$$(pgrep -f 'services[.](inventory|company|users|chat_support|gateway|agent_telegram_web_hook|agent_low_stock)[.]main:app' || true); \
	if [ -n "$$pids" ]; then \
		echo "Stopping project services: $$pids"; \
		kill $$pids; \
	else \
		echo "No project services are running."; \
	fi

create-tables:
	cd "$(dir $(abspath $(lastword $(MAKEFILE_LIST))))" && uv run python -m shared.db.main

drop-tables:
	cd "$(dir $(abspath $(lastword $(MAKEFILE_LIST))))" && uv run python -m shared.db.main drop


