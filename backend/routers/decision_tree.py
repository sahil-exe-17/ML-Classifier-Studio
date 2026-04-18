from fastapi import APIRouter, UploadFile, File, Form
from fastapi.responses import JSONResponse
from sklearn.tree import DecisionTreeClassifier, export_text
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, confusion_matrix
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


def build_tree_dict(tree, feature_names, class_names, node_id=0):
    children_left = tree.children_left
    children_right = tree.children_right
    feature = tree.feature
    threshold = tree.threshold
    value = tree.value

    node = {"id": int(node_id)}

    if children_left[node_id] == -1:
        class_counts = value[node_id][0]
        predicted = int(np.argmax(class_counts))
        node["type"] = "leaf"
        node["class"] = str(class_names[predicted])
        node["samples"] = int(sum(class_counts))
        node["distribution"] = {str(class_names[i]): int(c) for i, c in enumerate(class_counts)}
    else:
        node["type"] = "split"
        node["feature"] = str(feature_names[feature[node_id]])
        node["threshold"] = round(float(threshold[node_id]), 4)
        node["samples"] = int(sum(value[node_id][0]))
        node["left"] = build_tree_dict(tree, feature_names, class_names, children_left[node_id])
        node["right"] = build_tree_dict(tree, feature_names, class_names, children_right[node_id])
    return node


def run_decision_tree(df: pd.DataFrame, target_col: str, test_size: float, max_depth: int):
    X = df.drop(columns=[target_col])
    y = df[target_col]

    for col in X.columns:
        if X[col].dtype == object:
            le = LabelEncoder()
            X[col] = le.fit_transform(X[col].astype(str))

    le_y = LabelEncoder()
    y_enc = le_y.fit_transform(y.astype(str))
    classes = [str(c) for c in le_y.classes_]
    feature_names = [str(c) for c in X.columns]

    X_train, X_test, y_train, y_test = train_test_split(X, y_enc, test_size=test_size, random_state=42)

    model = DecisionTreeClassifier(max_depth=max_depth if max_depth > 0 else None, random_state=42)
    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)

    acc = float(accuracy_score(y_test, y_pred))
    cm = [[int(v) for v in row] for row in confusion_matrix(y_test, y_pred).tolist()]

    importances = [
        {"feature": str(feature_names[i]), "importance": round(float(v), 4)}
        for i, v in enumerate(model.feature_importances_)
    ]
    importances.sort(key=lambda x: x["importance"], reverse=True)

    tree_json = build_tree_dict(model.tree_, feature_names, classes)

    return {
        "accuracy": round(acc * 100, 2),
        "confusion_matrix": cm,
        "classes": classes,
        "feature_importances": importances,
        "feature_names": feature_names,
        "tree_json": tree_json,
        "num_train": int(len(X_train)),
        "num_test": int(len(X_test)),
        "max_depth": int(model.get_depth()),
        "num_leaves": int(model.get_n_leaves()),
        "predictions": [int(v) for v in y_pred[:20].tolist()],
        "actuals": [int(v) for v in y_test[:20].tolist()],
    }


@router.post("/sample")
def dt_sample(test_size: float = Form(0.2), max_depth: int = Form(4)):
    try:
        df = get_sample_df()
        result = run_decision_tree(df, "target", test_size, max_depth)
        return JSONResponse(content=result)
    except Exception as e:
        return JSONResponse(status_code=400, content={"error": str(e)})


@router.post("/upload")
async def dt_upload(
    file: UploadFile = File(...),
    target_col: str = Form(...),
    test_size: float = Form(0.2),
    max_depth: int = Form(4),
):
    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))
        if target_col not in df.columns:
            return JSONResponse(status_code=400, content={"error": f"Column '{target_col}' not found."})
        df = df.dropna()
        result = run_decision_tree(df, target_col, test_size, max_depth)
        return JSONResponse(content=result)
    except Exception as e:
        return JSONResponse(status_code=400, content={"error": str(e)})
