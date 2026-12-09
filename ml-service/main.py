"""
main.py — FastAPI ML Service
Serves risk predictions with SHAP-based explanations.
Port: 8000
"""

import json
import joblib
import numpy as np
import shap
from pathlib import Path
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# ─── Load artifacts ───────────────────────────────────────────────────────────
BASE_DIR   = Path(__file__).parent
MODELS_DIR = BASE_DIR / "models"

try:
    model  = joblib.load(MODELS_DIR / "model.pkl")
    scaler = joblib.load(MODELS_DIR / "scaler.pkl")
    with open(MODELS_DIR / "feature_names.json") as f:
        meta = json.load(f)
    FEATURE_NAMES = meta["feature_names"]
    BEST_MODEL_NAME = meta.get("best_model", "XGBoost")
    MODEL_LOADED = True
except FileNotFoundError:
    MODEL_LOADED = False
    FEATURE_NAMES = []
    BEST_MODEL_NAME = "unknown"
    print("⚠️  Model artifacts not found. Run train_model.py first.")

# ─── Plain-language feature labels ───────────────────────────────────────────
FEATURE_LABELS = {
    "gpa": "GPA / Academic Grade",
    "internal_marks": "Internal Assessment Marks",
    "assessment_avg": "Assessment Average Score",
    "failed_subjects": "Number of Failed Subjects",
    "performance_trend": "Academic Performance Trend",
    "attendance_pct": "Attendance Percentage",
    "consecutive_absences": "Consecutive Days Absent",
    "attendance_trend": "Attendance Trend",
    "missing_assignments": "Missing Assignments",
    "late_submissions": "Late Submissions",
    "incomplete_assignments": "Incomplete Assignments",
    "lms_logins_per_week": "LMS / Portal Activity",
    "participation_score": "Class Participation Score",
    "prior_failures": "Previous Academic Failures",
    "has_backlogs": "Has Subject Backlogs",
    "prior_risk_flag": "Previously Identified as At-Risk",
    "past_interventions": "Previous Interventions",
    "intervention_success_rate": "Past Intervention Success Rate",
}

FEATURE_EXPLANATIONS = {
    "gpa": ("low GPA", "strong GPA"),
    "internal_marks": ("low internal marks", "high internal marks"),
    "assessment_avg": ("low assessment scores", "high assessment scores"),
    "failed_subjects": ("failed subjects", "no failed subjects"),
    "performance_trend": ("declining performance", "improving performance"),
    "attendance_pct": ("low attendance", "regular attendance"),
    "consecutive_absences": ("frequent consecutive absences", "consistent attendance"),
    "attendance_trend": ("declining attendance", "improving attendance"),
    "missing_assignments": ("missing assignments", "all assignments submitted"),
    "late_submissions": ("late assignment submissions", "timely submissions"),
    "incomplete_assignments": ("incomplete work submitted", "complete submissions"),
    "lms_logins_per_week": ("low LMS engagement", "active LMS engagement"),
    "participation_score": ("low class participation", "high class participation"),
    "prior_failures": ("previous academic failures", "clean academic history"),
    "has_backlogs": ("has subject backlogs", "no backlogs"),
    "prior_risk_flag": ("previously flagged at-risk", "no prior risk flags"),
    "past_interventions": ("required past interventions", "no prior interventions needed"),
    "intervention_success_rate": ("low intervention success", "interventions were effective"),
}

# ─── Risk categorisation ──────────────────────────────────────────────────────
def score_to_level(score: float) -> str:
    if score < 30:   return "low"
    if score < 60:   return "moderate"
    if score < 80:   return "high"
    return "critical"

def score_to_label(score: float) -> str:
    lvl = score_to_level(score)
    return {
        "low": "Low Risk — Student appears stable",
        "moderate": "Moderate Risk — Warning signs exist; monitoring recommended",
        "high": "High Risk — Faculty intervention recommended",
        "critical": "Critical Risk — Immediate review and intervention required",
    }[lvl]

# ─── FastAPI app ──────────────────────────────────────────────────────────────
app = FastAPI(
    title="SREWS ML Service",
    description="Student Risk Management Early Warning System — ML Prediction API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Request / Response schemas ───────────────────────────────────────────────
class StudentFeatures(BaseModel):
    gpa: float = Field(..., ge=0, le=4.0)
    internal_marks: float = Field(..., ge=0, le=100)
    assessment_avg: float = Field(..., ge=0, le=100)
    failed_subjects: int = Field(..., ge=0, le=20)
    performance_trend: int = Field(..., ge=-1, le=1)
    attendance_pct: float = Field(..., ge=0, le=100)
    consecutive_absences: int = Field(..., ge=0)
    attendance_trend: int = Field(..., ge=-1, le=1)
    missing_assignments: int = Field(..., ge=0)
    late_submissions: int = Field(..., ge=0)
    incomplete_assignments: int = Field(..., ge=0)
    lms_logins_per_week: float = Field(..., ge=0)
    participation_score: float = Field(..., ge=0, le=100)
    prior_failures: int = Field(..., ge=0)
    has_backlogs: int = Field(..., ge=0, le=1)
    prior_risk_flag: int = Field(..., ge=0, le=1)
    past_interventions: int = Field(..., ge=0)
    intervention_success_rate: float = Field(..., ge=0, le=1)

class ContributingFactor(BaseModel):
    feature: str
    label: str
    shap_value: float
    direction: str   # "increases_risk" | "decreases_risk"
    magnitude: str   # "high" | "medium" | "low"
    explanation: str

class PredictionResponse(BaseModel):
    risk_score: float
    risk_probability: float
    risk_level: str
    risk_label: str
    contributing_factors: list[ContributingFactor]
    model_name: str
    model_version: str = "1.0"

# ─── SHAP explainer (built once) ─────────────────────────────────────────────
_explainer = None

def get_explainer():
    global _explainer
    if _explainer is None and MODEL_LOADED:
        try:
            _explainer = shap.TreeExplainer(model)
        except Exception:
            _explainer = shap.Explainer(model)
    return _explainer

def get_contributing_factors(features_arr: np.ndarray, top_n: int = 6) -> list[dict]:
    """Return top N SHAP-driven contributing factors."""
    explainer = get_explainer()
    if explainer is None:
        return []
    try:
        shap_values = explainer.shap_values(features_arr)
        # For binary classifiers shap_values may be list[2] or array
        if isinstance(shap_values, list) and len(shap_values) == 2:
            sv = shap_values[1][0]  # class=1 (at_risk)
        else:
            sv = np.array(shap_values).flatten()[:len(FEATURE_NAMES)]

        # Sort by absolute impact
        pairs = sorted(zip(FEATURE_NAMES, sv), key=lambda x: abs(x[1]), reverse=True)

        factors = []
        for feat, sv_val in pairs[:top_n]:
            abs_sv = abs(sv_val)
            direction = "increases_risk" if sv_val > 0 else "decreases_risk"
            magnitude = "high" if abs_sv > 0.1 else ("medium" if abs_sv > 0.03 else "low")
            neg_label, pos_label = FEATURE_EXPLANATIONS.get(feat, (feat, feat))
            explanation = neg_label if sv_val > 0 else pos_label
            factors.append({
                "feature": feat,
                "label": FEATURE_LABELS.get(feat, feat),
                "shap_value": round(float(sv_val), 4),
                "direction": direction,
                "magnitude": magnitude,
                "explanation": explanation,
            })
        return factors
    except Exception as e:
        print(f"SHAP error: {e}")
        return []

# ─── Routes ───────────────────────────────────────────────────────────────────
@app.get("/health")
def health():
    return {
        "status": "ok",
        "model_loaded": MODEL_LOADED,
        "model_name": BEST_MODEL_NAME,
        "features": len(FEATURE_NAMES),
    }

@app.post("/predict", response_model=PredictionResponse)
def predict(features: StudentFeatures):
    if not MODEL_LOADED:
        raise HTTPException(503, "Model not loaded. Run train_model.py first.")

    feat_dict = features.model_dump()
    arr = np.array([[feat_dict[f] for f in FEATURE_NAMES]])
    arr_scaled = scaler.transform(arr)

    prob = float(model.predict_proba(arr_scaled)[0][1])
    risk_score = round(prob * 100, 1)
    risk_level = score_to_level(risk_score)
    risk_label = score_to_label(risk_score)

    contributing_factors = get_contributing_factors(arr_scaled)

    return PredictionResponse(
        risk_score=risk_score,
        risk_probability=round(prob, 4),
        risk_level=risk_level,
        risk_label=risk_label,
        contributing_factors=contributing_factors,
        model_name=BEST_MODEL_NAME,
    )

@app.get("/model-info")
def model_info():
    return {
        "model_name": BEST_MODEL_NAME,
        "features": FEATURE_NAMES,
        "feature_labels": FEATURE_LABELS,
        "model_loaded": MODEL_LOADED,
    }
