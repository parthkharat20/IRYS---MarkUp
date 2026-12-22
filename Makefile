PYTHON ?= python3

.PHONY: help check app build-app serve probe probe-build probe-check

help:
	@echo "make probe        Build and serve the PDF inspector on 127.0.0.1:4178"
	@echo "make probe-check  Run field tests and live local parser comparisons"
	@echo "make app    Install locked dependencies, build and run MarkFlip"
	@echo "make serve  Start the previously built app on 127.0.0.1:8765"
	@echo "make check  Verify documents, configuration and benchmark fixtures"

check:
	$(PYTHON) -I scripts/check_foundation.py

probe-build:
	npm --prefix apps/web ci
	npm --prefix apps/web run probe:build

probe: probe-build
	npm --prefix apps/web run probe:serve

probe-check: probe-build
	uv sync --locked --group app --group field --python 3.12
	.venv/bin/pytest examples/field
	node --test apps/web/probe/tests/*.test.mjs
	node examples/field/reproduce.mjs
	npm --prefix apps/web run probe:browser

app: build-app
	$(MAKE) serve

build-app:
	uv sync --locked --group app --python 3.12
	npm --prefix apps/web ci
	npm --prefix apps/web run build

serve:
	.venv/bin/python apps/api/serve.py
