SHELL := /bin/bash

.PHONY: help install dev run start backend frontend test build import-content production

help:
	@echo "Available commands:"
	@echo "  make install  Install backend and frontend dependencies"
	@echo "  make          Start backend and frontend together"
	@echo "  make start    Start backend and frontend together"
	@echo "  make backend  Start only the backend (port 5000)"
	@echo "  make frontend Start only the frontend (port 5173)"
	@echo "  make test     Run backend tests"
	@echo "  make build    Build the frontend for production"
	@echo "  make production Update the production folder from the latest commit"
	@echo "  make import-content Initialize empty site settings in MongoDB"

install:
	npm --prefix backend install
	npm --prefix frontend install

dev:
	@./scripts/clean-dev-ports.sh all
	@set -m; \
		npm --prefix backend run dev & backend_pid=$$!; \
		npm --prefix frontend run dev & frontend_pid=$$!; \
		stop_group() { kill -TERM -- -$$1 2>/dev/null || true; }; \
		cleanup() { trap - INT TERM EXIT; stop_group $$backend_pid; stop_group $$frontend_pid; wait $$backend_pid 2>/dev/null || true; wait $$frontend_pid 2>/dev/null || true; }; \
		trap cleanup INT TERM EXIT; \
		wait -n $$backend_pid $$frontend_pid; status=$$?; \
		cleanup; \
		exit $$status

run: dev

start: dev

backend:
	@./scripts/clean-dev-ports.sh backend
	npm --prefix backend run dev

frontend:
	@./scripts/clean-dev-ports.sh frontend
	npm --prefix frontend run dev

test:
	npm --prefix backend test

build:
	npm --prefix frontend run build

import-content:
	npm --prefix backend run content:import

production:
	node scripts/update-production.js

.DEFAULT_GOAL := dev
