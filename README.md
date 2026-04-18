# ML Classifier Studio

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/sahil-exe-17/ML-Classifier-Studio)

A full-stack web application to explore 5 ML classification algorithms interactively.

## Tech Stack
- **Frontend**: React + Vite + Tailwind CSS + Recharts
- **Backend**: FastAPI + Python
- **ML**: scikit-learn, mlxtend, pandas, numpy

## Folder Structure
```
ML Classifier Studio/
├── backend/
│   ├── main.py              # FastAPI app entry point
│   ├── requirements.txt     # Python dependencies
│   └── routers/
│       ├── apriori.py       # Association rules
│       ├── naive_bayes.py   # Gaussian Naive Bayes
│       ├── rule_based.py    # IF-THEN expert rules
│       ├── decision_tree.py # CART decision tree
│       └── knn.py           # k-Nearest Neighbors
├── frontend/
│   ├── src/
│   │   ├── pages/           # One page per algorithm
│   │   ├── components/      # Shared UI components
│   │   ├── App.jsx          # Router + layout
│   │   └── main.jsx         # React entry
│   └── index.html
├── start_backend.bat        # One-click backend start
└── start_frontend.bat       # One-click frontend start
```

## Quick Start

### 1. Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
API docs available at: http://localhost:8000/docs

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
App available at: http://localhost:5173

### Or use the one-click scripts:
- Double-click `start_backend.bat`
- Double-click `start_frontend.bat`

## Algorithms & Endpoints

| Algorithm        | Endpoint              | Sample Dataset    |
|------------------|-----------------------|-------------------|
| Apriori          | POST /api/apriori/sample | Grocery transactions |
| Naive Bayes      | POST /api/naive-bayes/sample | Iris flowers |
| Rule-Based       | GET /api/rule-based/sample | Loan approvals |
| Decision Tree    | POST /api/decision-tree/sample | Iris flowers |
| KNN              | POST /api/knn/sample | Iris flowers |

## Upload Your Own Data
- For CSV classifiers: upload any `.csv` file and specify the target column name
- For Apriori: upload a `.csv` or `.txt` with one transaction per line, items comma-separated

## Features
- Every algorithm works immediately on launch with preloaded sample data
- Adjustable parameters via sliders (min support, k value, max depth, test split)
- Confusion matrix for all classification algorithms
- Per-class precision / recall / F1 metrics (Naive Bayes)
- Interactive collapsible decision tree visualizer
- Feature importance bar chart (Decision Tree)
- Nearest-neighbor explorer showing distances (KNN)
- Association rules table with lift colouring (Apriori)
- Live rule builder with AND conditions (Rule-Based)
- Plain-English explanation panel on every page
