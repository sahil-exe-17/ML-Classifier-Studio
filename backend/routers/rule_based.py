from fastapi import APIRouter
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Any
import operator

router = APIRouter()

OPS = {
    "==": operator.eq,
    "!=": operator.ne,
    ">": operator.gt,
    ">=": operator.ge,
    "<": operator.lt,
    "<=": operator.le,
}

SAMPLE_RECORDS = [
    {"age": 25, "income": 40000, "credit_score": 650, "employed": "yes"},
    {"age": 45, "income": 95000, "credit_score": 780, "employed": "yes"},
    {"age": 19, "income": 15000, "credit_score": 580, "employed": "no"},
    {"age": 33, "income": 62000, "credit_score": 710, "employed": "yes"},
    {"age": 55, "income": 30000, "credit_score": 620, "employed": "no"},
    {"age": 28, "income": 75000, "credit_score": 760, "employed": "yes"},
    {"age": 22, "income": 20000, "credit_score": 600, "employed": "no"},
    {"age": 40, "income": 110000, "credit_score": 800, "employed": "yes"},
]

SAMPLE_RULES = [
    {"conditions": [{"field": "credit_score", "op": ">=", "value": 750}], "label": "Approved"},
    {"conditions": [{"field": "income", "op": ">=", "value": 80000}, {"field": "employed", "op": "==", "value": "yes"}], "label": "Approved"},
    {"conditions": [{"field": "credit_score", "op": "<", "value": 600}], "label": "Denied"},
    {"conditions": [{"field": "age", "op": "<", "value": 21}], "label": "Denied"},
]
DEFAULT_LABEL = "Review"


class Condition(BaseModel):
    field: str
    op: str
    value: Any


class Rule(BaseModel):
    conditions: list[Condition]
    label: str


class RuleRequest(BaseModel):
    rules: list[Rule]
    default_label: str = "Unknown"
    records: list[dict[str, Any]]


def apply_rules(rules: list[Rule], default_label: str, records: list[dict]):
    results = []
    for record in records:
        assigned = default_label
        matched_rule = None
        for rule in rules:
            match = True
            for cond in rule.conditions:
                fn = OPS.get(cond.op)
                if fn is None:
                    match = False
                    break
                rec_val = record.get(cond.field)
                try:
                    # Try numeric comparison
                    rv = float(rec_val) if rec_val is not None else None
                    cv = float(cond.value)
                    if rv is None or not fn(rv, cv):
                        match = False
                        break
                except (ValueError, TypeError):
                    # String comparison
                    if not fn(str(rec_val), str(cond.value)):
                        match = False
                        break
            if match:
                assigned = rule.label
                matched_rule = [f"{c.field} {c.op} {c.value}" for c in rule.conditions]
                break
        results.append({"record": record, "prediction": assigned, "matched_rule": matched_rule})
    return results


@router.post("/run")
def rule_based_run(req: RuleRequest):
    try:
        results = apply_rules(req.rules, req.default_label, req.records)
        label_counts = {}
        for r in results:
            lbl = r["prediction"]
            label_counts[lbl] = label_counts.get(lbl, 0) + 1
        return JSONResponse(content={"results": results, "summary": label_counts, "total": len(results)})
    except Exception as e:
        return JSONResponse(status_code=400, content={"error": str(e)})


@router.get("/sample")
def rule_based_sample():
    results = apply_rules(
        [Rule(**r) for r in SAMPLE_RULES], DEFAULT_LABEL, SAMPLE_RECORDS
    )
    label_counts = {}
    for r in results:
        lbl = r["prediction"]
        label_counts[lbl] = label_counts.get(lbl, 0) + 1
    return JSONResponse(content={
        "results": results,
        "summary": label_counts,
        "total": len(results),
        "default_rules": SAMPLE_RULES,
        "default_records": SAMPLE_RECORDS,
    })
