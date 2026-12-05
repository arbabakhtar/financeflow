# FinanceFlow — Personal Finance Dashboard

A responsive React frontend for tracking personal income, expenses, budgets, and spending patterns.

## Features
- Overview dashboard with balance, income, expenses, and savings rate
- Cash-flow chart and spending breakdown
- Add and delete transactions
- Search and filter transactions
- Budget progress cards
- CSV export
- Dark/light theme
- Local storage persistence (no backend or database required)
- Responsive layout for mobile and desktop

## Tech stack
- React
- Vite
- CSS
- Recharts
- Lucide React
- Browser Local Storage

## Run locally
1. Install Node.js (LTS).
2. Open this folder in VS Code.
3. Open the VS Code terminal.
4. Run:

```bash
npm install
npm run dev
```

5. Open the local URL printed by Vite, usually `http://localhost:5173`.

## Production build

```bash
npm run build
npm run preview
```

## Notes
This is a frontend portfolio project. Data is saved in the current browser using Local Storage. The sample dashboard chart uses demo monthly data; transaction totals and category breakdown update from your transactions. Currency is currently set to USD in `src/App.jsx`.
