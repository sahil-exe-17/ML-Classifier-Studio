from fastapi import APIRouter, UploadFile, File, Form
from fastapi.responses import JSONResponse
from sklearn.neighbors import KNeighborsClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, confusion_matrix
from sklearn.datasets import load_iris
from sklearn.preprocessing import LabelEncoder, StandardScaler
import pandas as pd
import numpy as np
import io

router = APIRouter()


def get_sample_df():
    iris = load_iris()
    df = pd.DataFrame(iris.data, columns=iris.feature_names)
    df["target"] = [iris.target_names[t] for t in iris.target]
    return df


def run_knn(df: pd.DataFrame, target_col: str, test_size: float, k: int):
    X = df.drop(columns=[target_col])
    y = df[target_col]

    for col in X.columns:
        if X[col].dtype == object:
            le = LabelEncoder()
            X[col] = le.fit_transform(X[col].astype(str))

    le_y = LabelEncoder()
    y_enc = le_y.fit_transform(y.astype(str))
    classes = list(le_y.classes_)
    feature_names = list(X.columns)

    X_train, X_test, y_train, y_test = train_test_split(
        X.values, y_enc, test_size=test_size, random_state=42
    )

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    model = KNeighborsClassifier(n_neighbors=k)
    model.fit(X_train_scaled, y_train)
    y_pred = model.predict(X_test_scaled)

    acc = accuracy_score(y_test, y_pred)
    cm = confusion_matrix(y_test, y_pred).tolist()

    # Get nearest neighbours for first 10 test samples
    distances, indices = model.kneighbors(X_test_scaled[:10])
    neighbors_info = []
    for i in range(len(distances)):
        neighbors_info.append({
            "test_sample": {feature_names[j]: round(float(X_test[i][j]), 4) for j in range(len(feature_names))},
            "prediction": classes[y_pred[i]],
            "actual": classes[y_test[i]],
            "neighbors": [
                {
                    "distance": round(float(distances[i][n]), 4),
                    "label": classes[y_train[indices[i][n]]],
                    "features": {feature_names[j]: round(float(X_train[indices[i][n]][j]), 4) for j in range(len(feature_names))},
                }
                for n in range(k)
            ],
        })

    return {
        "accuracy": round(acc * 100, 2),
        "confusion_matrix": cm,
        "classes": classes,
        "k": k,
        "feature_names": feature_names,
        "num_train": len(X_train),
        "num_test": len(X_test),
        "neighbors_info": neighbors_info,
        "predictions": y_pred[:20].tolist(),
        "actuals": y_test[:20].tolist(),
    }


@router.post("/sample")
def knn_sample(k: int = Form(5), test_size: float = Form(0.2)):
    try:
        df = get_sample_df()
        result = run_knn(df, "target", test_size, k)
        return JSONResponse(content=result)
    except Exception as e:
        return JSONResponse(status_code=400, content={"error": str(e)})


@router.post("/upload")
async def knn_upload(
    file: UploadFile = File(...),
    target_col: str = Form(...),
    k: int = Form(5),
    test_size: float = Form(0.2),
):
    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))
        if target_col not in df.columns:
            return JSONResponse(status_code=400, content={"error": f"Column '{target_col}' not found."})
        df = df.dropna()
        result = run_knn(df, target_col, test_size, k)
        return JSONResponse(content=result)
    except Exception as e:
        return JSONResponse(status_code=400, content={"error": str(e)})
