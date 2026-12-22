PYTHON ?= python3

.PHONY: help check app build-app serve

help:
	@echo "make app    Install locked dependencies, build and run MarkFlip"
	@echo "make serve  Start the previously built app on 127.0.0.1:8765"
	@echo "make check  Verify documents, configuration and benchmark fixtures"

check:
	$(PYTHON) -I scripts/check_foundation.py

app: build-app
	$(MAKE) serve

build-app:
	uv sync --locked --group app --python 3.12
	npm --prefix apps/web ci
	npm --prefix apps/web run build

serve:
	.venv/bin/python apps/api/serve.py
