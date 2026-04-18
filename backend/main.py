from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from mangum import Mangum
from routers import apriori, naive_bayes, rule_based, decision_tree, knn

app = FastAPI(title="ML Classifier Studio API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(apriori.router, prefix="/api/apriori", tags=["Apriori"])
app.include_router(naive_bayes.router, prefix="/api/naive-bayes", tags=["Naive Bayes"])
app.include_router(rule_based.router, prefix="/api/rule-based", tags=["Rule-Based"])
app.include_router(decision_tree.router, prefix="/api/decision-tree", tags=["Decision Tree"])
app.include_router(knn.router, prefix="/api/knn", tags=["KNN"])


@app.get("/")
def root():
    return {"message": "ML Classifier Studio API is running."}

handler = Mangum(app)
