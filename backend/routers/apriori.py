from fastapi import APIRouter, UploadFile, File, Form
from fastapi.responses import JSONResponse
from mlxtend.frequent_patterns import apriori, association_rules
from mlxtend.preprocessing import TransactionEncoder
import pandas as pd
import io
import json

router = APIRouter()

SAMPLE_TRANSACTIONS = [
    ["milk", "bread", "butter"],
    ["beer", "bread"],
    ["milk", "diapers", "beer", "cola"],
    ["milk", "bread", "diapers", "butter"],
    ["bread", "butter", "cola"],
    ["beer", "cola"],
    ["milk", "diapers", "beer"],
    ["milk", "bread", "butter", "cola"],
    ["bread", "diapers"],
    ["milk", "butter", "cola"],
]


def run_apriori(transactions: list[list[str]], min_support: float, min_confidence: float):
    te = TransactionEncoder()
    te_array = te.fit_transform(transactions)
    df = pd.DataFrame(te_array, columns=te.columns_)

    frequent = apriori(df, min_support=min_support, use_colnames=True)
    if frequent.empty:
        return {"frequent_itemsets": [], "association_rules": [], "num_transactions": len(transactions)}

    frequent["itemsets"] = frequent["itemsets"].apply(lambda x: list(x))
    frequent_list = frequent.sort_values("support", ascending=False).to_dict(orient="records")

    rules = association_rules(frequent, metric="confidence", min_threshold=min_confidence)
    rules["antecedents"] = rules["antecedents"].apply(lambda x: list(x))
    rules["consequents"] = rules["consequents"].apply(lambda x: list(x))
    rules_list = rules[["antecedents", "consequents", "support", "confidence", "lift"]].sort_values(
        "lift", ascending=False
    ).head(30).to_dict(orient="records")

    return {
        "frequent_itemsets": frequent_list,
        "association_rules": rules_list,
        "num_transactions": len(transactions),
    }


@router.post("/sample")
def apriori_sample(
    min_support: float = Form(0.3),
    min_confidence: float = Form(0.6),
):
    try:
        result = run_apriori(SAMPLE_TRANSACTIONS, min_support, min_confidence)
        return JSONResponse(content=result)
    except Exception as e:
        return JSONResponse(status_code=400, content={"error": str(e)})


@router.post("/upload")
async def apriori_upload(
    file: UploadFile = File(...),
    min_support: float = Form(0.3),
    min_confidence: float = Form(0.6),
):
    try:
        contents = await file.read()
        text = contents.decode("utf-8")
        transactions = []
        for line in text.strip().splitlines():
            items = [i.strip() for i in line.split(",") if i.strip()]
            if items:
                transactions.append(items)
        if not transactions:
            return JSONResponse(status_code=400, content={"error": "No valid transactions found."})
        result = run_apriori(transactions, min_support, min_confidence)
        return JSONResponse(content=result)
    except Exception as e:
        return JSONResponse(status_code=400, content={"error": str(e)})
