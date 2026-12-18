# Architecture

## Overview

SavvySpend is a two-tier app: a FastAPI backend (expense CRUD + a small ML budget-forecasting
service) and a React/MUI single-page frontend.

```
 ┌──────────────┐        HTTP/JSON        ┌───────────────────┐
 │   Frontend   │  ───────────────────►   │     Backend        │
 │  React + MUI │  ◄───────────────────   │     FastAPI         │
 └──────────────┘                         │  ├─ /api/expenses   │
                                           │  └─ /api/ml         │
                                           │        │            │
                                           │        ▼            │
                                           │  SQLite (SQLAlchemy) │
                                           └───────────────────┘
```

## Backend

- `app/api/expenses.py` — CRUD endpoints for expenses, backed by SQLAlchemy + SQLite.
  Supports `?category=` filtering and exposes `GET /categories`.
- `app/db/models.py` — the `Expense` ORM model (now includes `category`).
- `app/core/config.py` — environment-driven settings (`DATABASE_URL`, `ALLOWED_ORIGINS`).
- `app/core/categorize.py` — keyword-based auto-categorizer; used when a client doesn't
  supply a category explicitly, so categorizing expenses isn't manual work.
- `ml_models/predictors/budget_forecast.py` — a `LinearRegression`-based forecaster, exposed
  via `/api/ml/predict` and `/api/ml/train`, persisted to disk with `joblib`.

## Frontend

- `src/theme.js` — the app's design tokens (palette, type scale, component overrides) for
  both light and dark mode.
- `src/pages/Dashboard.jsx` — main screen: quick-add chips, the add-expense form, a
  searchable/filterable/sortable expense table with CSV export, and the ML train/predict panel.
- `src/components/SummaryCards.jsx` — at-a-glance totals (this month, all-time, count, average).
- `src/components/ExpenseCharts.jsx` — category breakdown donut and 6-month trend bar chart
  (via `recharts`), computed client-side from the already-loaded expense list.
- `src/components/QuickAddChips.jsx` — one-click logging of common recurring expenses.
- `src/utils/categoryStyles.js` — shared category → icon/color mapping used by the table and charts.
- `src/utils/csv.js` — client-side CSV export of the currently visible rows.
- `src/services/api.js` — shared `axios` instance, base URL from `REACT_APP_API_BASE_URL`.

## Planned

- Authentication and per-user expense scoping.
- Bank transaction sync (`sync_transactions.py`).
- Richer forecasting features (categories, recurring spend detection, seasonality).
