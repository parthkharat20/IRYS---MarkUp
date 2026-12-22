PYTHON ?= python3

.PHONY: help check

help:
	@echo "make check   Verify documents, configuration and benchmark fixtures"

check:
	$(PYTHON) -I scripts/check_foundation.py
