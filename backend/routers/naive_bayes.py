from fastapi import APIRouter, UploadFile, File, Form
from fastapi.responses import JSONResponse
from sklearn.naive_bayes import GaussianNB
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report
from sklearn.datasets import load_iris
from sklearn.preprocessing import LabelEncoder
import pandas as pd
import numpy as np
import io

router = APIRouter()


def get_sample_df():
    iris = load_iris()
    df = pd.DataFrame(iris.data, columns=iris.feature_names)
    df["target"] = [iris.target_names[t] for t in iris.target]
    return df


def run_naive_bayes(df: pd.DataFrame, target_col: str, test_size: float):
    X = df.drop(columns=[target_col])
    y = df[target_col]

    # Encode non-numeric feature columns
    encoders = {}
    for col in X.columns:
        if X[col].dtype == object:
            le = LabelEncoder()
            X[col] = le.fit_transform(X[col].astype(str))
            encoders[col] = le

    le_y = LabelEncoder()
    y_enc = le_y.fit_transform(y.astype(str))
    classes = list(le_y.classes_)

    X_train, X_test, y_train, y_test = train_test_split(X, y_enc, test_size=test_size, random_state=42)

    model = GaussianNB()
    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)

    acc = accuracy_score(y_test, y_pred)
    cm = confusion_matrix(y_test, y_pred).tolist()
    report = classification_report(y_test, y_pred, target_names=classes, output_dict=True)

    # Feature names
    feature_names = list(X.columns)

    return {
        "accuracy": round(acc * 100, 2),
        "confusion_matrix": cm,
        "classes": classes,
        "classification_report": report,
        "feature_names": feature_names,
        "num_train": len(X_train),
        "num_test": len(X_test),
        "predictions": y_pred[:20].tolist(),
        "actuals": y_test[:20].tolist(),
        "class_labels": classes,
    }


@router.post("/sample")
def nb_sample(test_size: float = Form(0.2)):
    try:
        df = get_sample_df()
        result = run_naive_bayes(df, "target", test_size)
        return JSONResponse(content=result)
    except Exception as e:
        return JSONResponse(status_code=400, content={"error": str(e)})


@router.post("/upload")
async def nb_upload(
    file: UploadFile = File(...),
    target_col: str = Form(...),
    test_size: float = Form(0.2),
):
    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))
        if target_col not in df.columns:
            return JSONResponse(status_code=400, content={"error": f"Column '{target_col}' not found."})
        df = df.dropna()
        result = run_naive_bayes(df, target_col, test_size)
        return JSONResponse(content=result)
    except Exception as e:
        return JSONResponse(status_code=400, content={"error": str(e)})
