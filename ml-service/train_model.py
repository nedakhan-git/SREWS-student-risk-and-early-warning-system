"""
train_model.py
Trains and compares Baseline, Logistic Regression, Random Forest, and XGBoost.
Selects best model by recall (missing true at-risk students is costly).
Exports: model.pkl, scaler.pkl, feature_names.json, evaluation_results.json
"""

import json
import warnings
import numpy as np
import pandas as pd
import joblib
from pathlib import Path

from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, confusion_matrix, classification_report
)
from xgboost import XGBClassifier
from imblearn.over_sampling import SMOTE

warnings.filterwarnings("ignore")

# ─── Paths ────────────────────────────────────────────────────────────────────
BASE_DIR    = Path(__file__).parent
DATA_PATH   = BASE_DIR / "data" / "students.csv"
MODELS_DIR  = BASE_DIR / "models"
MODELS_DIR.mkdir(exist_ok=True)

FEATURE_COLS = [
    "gpa", "internal_marks", "assessment_avg", "failed_subjects",
    "performance_trend", "attendance_pct", "consecutive_absences",
    "attendance_trend", "missing_assignments", "late_submissions",
    "incomplete_assignments", "lms_logins_per_week", "participation_score",
    "prior_failures", "has_backlogs", "prior_risk_flag",
    "past_interventions", "intervention_success_rate",
]
TARGET_COL = "at_risk"


def load_data():
    df = pd.read_csv(DATA_PATH)
    X = df[FEATURE_COLS]
    y = df[TARGET_COL]
    print(f"📊 Dataset: {len(df)} samples | At-risk: {y.sum()} ({y.mean()*100:.1f}%)")
    return X, y


def rule_based_baseline(X_test: pd.DataFrame) -> np.ndarray:
    """Simple threshold-based rule classifier (the traditional approach)."""
    preds = (
        (X_test["gpa"] < 2.0) |
        (X_test["attendance_pct"] < 70) |
        (X_test["missing_assignments"] >= 3) |
        (X_test["failed_subjects"] >= 2) |
        (X_test["consecutive_absences"] >= 7)
    ).astype(int)
    return preds.values


def evaluate_model(name: str, y_true: np.ndarray, y_pred: np.ndarray,
                   y_proba: np.ndarray = None) -> dict:
    cm = confusion_matrix(y_true, y_pred)
    result = {
        "model": name,
        "accuracy":  round(accuracy_score(y_true, y_pred), 4),
        "precision": round(precision_score(y_true, y_pred, zero_division=0), 4),
        "recall":    round(recall_score(y_true, y_pred, zero_division=0), 4),
        "f1":        round(f1_score(y_true, y_pred, zero_division=0), 4),
        "roc_auc":   round(roc_auc_score(y_true, y_proba) if y_proba is not None else 0.0, 4),
        "confusion_matrix": cm.tolist(),
    }
    print(f"\n  {'─'*40}")
    print(f"  Model: {name}")
    print(f"  Accuracy : {result['accuracy']:.4f}")
    print(f"  Precision: {result['precision']:.4f}")
    print(f"  Recall   : {result['recall']:.4f}  ← key metric")
    print(f"  F1       : {result['f1']:.4f}")
    print(f"  ROC-AUC  : {result['roc_auc']:.4f}")
    print(f"  Confusion Matrix:\n{cm}")
    return result


def main():
    print("=" * 50)
    print("  SREWS Model Training Pipeline")
    print("=" * 50)

    # 1. Load data
    X, y = load_data()
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # 2. Scale
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled  = scaler.transform(X_test)

    # 3. Handle class imbalance with SMOTE
    smote = SMOTE(random_state=42)
    X_train_res, y_train_res = smote.fit_resample(X_train_scaled, y_train)
    print(f"\n🔄 After SMOTE: {len(X_train_res)} training samples")

    results = []

    # ── A. Rule-based Baseline ─────────────────────────────────────────────
    print("\n[1/4] Evaluating Rule-Based Baseline...")
    y_pred_rb = rule_based_baseline(X_test)
    results.append(evaluate_model(
        "Rule-Based Baseline", y_test.values, y_pred_rb, y_proba=None
    ))

    # ── B. Logistic Regression ─────────────────────────────────────────────
    print("\n[2/4] Training Logistic Regression...")
    lr = LogisticRegression(max_iter=1000, random_state=42, class_weight="balanced")
    lr.fit(X_train_res, y_train_res)
    y_pred_lr = lr.predict(X_test_scaled)
    y_prob_lr = lr.predict_proba(X_test_scaled)[:, 1]
    results.append(evaluate_model("Logistic Regression", y_test.values, y_pred_lr, y_prob_lr))

    # ── C. Random Forest ──────────────────────────────────────────────────
    print("\n[3/4] Training Random Forest...")
    rf = RandomForestClassifier(
        n_estimators=200, max_depth=10, class_weight="balanced",
        random_state=42, n_jobs=-1
    )
    rf.fit(X_train_res, y_train_res)
    y_pred_rf = rf.predict(X_test_scaled)
    y_prob_rf = rf.predict_proba(X_test_scaled)[:, 1]
    results.append(evaluate_model("Random Forest", y_test.values, y_pred_rf, y_prob_rf))

    # ── D. XGBoost ────────────────────────────────────────────────────────
    print("\n[4/4] Training XGBoost...")
    scale_pos = int((y_train_res == 0).sum() / max((y_train_res == 1).sum(), 1))
    xgb = XGBClassifier(
        n_estimators=300, max_depth=6, learning_rate=0.05,
        subsample=0.8, colsample_bytree=0.8,
        scale_pos_weight=scale_pos,
        random_state=42, eval_metric="logloss",
        verbosity=0
    )
    xgb.fit(X_train_res, y_train_res)
    y_pred_xgb = xgb.predict(X_test_scaled)
    y_prob_xgb = xgb.predict_proba(X_test_scaled)[:, 1]
    results.append(evaluate_model("XGBoost", y_test.values, y_pred_xgb, y_prob_xgb))

    # ── Select best by recall ─────────────────────────────────────────────
    trained_models = {
        "Logistic Regression": (lr, y_prob_lr, results[1]),
        "Random Forest": (rf, y_prob_rf, results[2]),
        "XGBoost": (xgb, y_prob_xgb, results[3]),
    }
    best_name = max(
        trained_models.keys(),
        key=lambda k: trained_models[k][2]["recall"] * 0.6 + trained_models[k][2]["f1"] * 0.4
    )
    best_model = trained_models[best_name][0]

    print(f"\n{'='*50}")
    print(f"🏆 Best Model: {best_name}")
    print(f"{'='*50}")

    # ── Save artifacts ────────────────────────────────────────────────────
    joblib.dump(best_model, MODELS_DIR / "model.pkl")
    joblib.dump(scaler, MODELS_DIR / "scaler.pkl")

    feature_meta = {"feature_names": FEATURE_COLS, "best_model": best_name}
    with open(MODELS_DIR / "feature_names.json", "w") as f:
        json.dump(feature_meta, f, indent=2)

    with open(MODELS_DIR / "evaluation_results.json", "w") as f:
        json.dump(results, f, indent=2)

    print(f"\n✅ Saved:")
    print(f"   models/model.pkl      ({best_name})")
    print(f"   models/scaler.pkl")
    print(f"   models/feature_names.json")
    print(f"   models/evaluation_results.json")

    # ── Feature importances ───────────────────────────────────────────────
    if hasattr(best_model, "feature_importances_"):
        importances = best_model.feature_importances_
        feat_imp = dict(zip(FEATURE_COLS, importances.tolist()))
        with open(MODELS_DIR / "feature_importances.json", "w") as f:
            json.dump(feat_imp, f, indent=2)
        print(f"   models/feature_importances.json")

        print("\n📈 Top 10 Feature Importances:")
        sorted_feats = sorted(feat_imp.items(), key=lambda x: x[1], reverse=True)[:10]
        for feat, imp in sorted_feats:
            bar = "█" * int(imp * 50)
            print(f"   {feat:<35} {bar} {imp:.4f}")

    print("\n✅ Training complete!")


if __name__ == "__main__":
    main()
