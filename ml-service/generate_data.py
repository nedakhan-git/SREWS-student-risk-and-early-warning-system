"""
generate_data.py
Generates ~1500 synthetic student records with realistic feature correlations.
Labels are assigned using a combination of domain rules + noise to simulate real-world data.
"""

import numpy as np
import pandas as pd
from pathlib import Path

np.random.seed(42)
N = 1500

def generate_students(n: int) -> pd.DataFrame:
    # ── Latent "true difficulty" per student ──────────────────────────────
    difficulty = np.random.beta(2, 5, n)  # skewed left – most students OK

    # ── Academic features ─────────────────────────────────────────────────
    gpa = np.clip(4.0 - difficulty * 3.5 + np.random.normal(0, 0.3, n), 0, 4.0)
    internal_marks = np.clip(80 - difficulty * 50 + np.random.normal(0, 8, n), 0, 100)
    assessment_avg  = np.clip(75 - difficulty * 45 + np.random.normal(0, 10, n), 0, 100)
    failed_subjects = np.clip(np.round(difficulty * 4 + np.random.poisson(0.2, n)), 0, 6).astype(int)
    # Performance trend: -1 (declining), 0 (stable), 1 (improving)
    trend_raw = -difficulty + np.random.normal(0, 0.3, n)
    performance_trend = np.where(trend_raw > 0.15, 1, np.where(trend_raw < -0.15, -1, 0))

    # ── Attendance features ───────────────────────────────────────────────
    attendance_pct = np.clip(95 - difficulty * 55 + np.random.normal(0, 7, n), 20, 100)
    consecutive_absences = np.clip(np.round(difficulty * 12 + np.random.exponential(1, n)), 0, 20).astype(int)
    # Attendance trend
    att_trend_raw = -difficulty + np.random.normal(0, 0.4, n)
    attendance_trend = np.where(att_trend_raw > 0.2, 1, np.where(att_trend_raw < -0.2, -1, 0))

    # ── Submission features ───────────────────────────────────────────────
    total_assignments = np.random.randint(8, 20, n)
    missing_assignments = np.clip(np.round(difficulty * 6 + np.random.poisson(0.5, n)), 0, 10).astype(int)
    late_submissions    = np.clip(np.round(difficulty * 4 + np.random.poisson(1, n)), 0, 8).astype(int)
    incomplete_assignments = np.clip(np.round(difficulty * 3 + np.random.poisson(0.3, n)), 0, 5).astype(int)

    # ── Engagement features ───────────────────────────────────────────────
    lms_logins_per_week  = np.clip(15 - difficulty * 13 + np.random.normal(0, 2, n), 0, 20)
    participation_score  = np.clip(85 - difficulty * 60 + np.random.normal(0, 10, n), 0, 100)

    # ── Academic history ──────────────────────────────────────────────────
    prior_failures = np.clip(np.round(difficulty * 3 + np.random.poisson(0.3, n)), 0, 5).astype(int)
    has_backlogs   = (prior_failures > 0).astype(int)
    prior_risk_flag = np.where(difficulty > 0.55, np.random.binomial(1, 0.8, n), np.random.binomial(1, 0.05, n)).astype(int)

    # ── Intervention history ──────────────────────────────────────────────
    past_interventions = np.clip(np.round(prior_risk_flag * 2 + np.random.poisson(0.2, n)), 0, 5).astype(int)
    intervention_success_rate = np.where(
        past_interventions > 0,
        np.clip(np.random.normal(0.55, 0.2, n), 0, 1),
        0.0
    )

    # ── Label: at_risk (binary) ───────────────────────────────────────────
    # Risk score is a weighted combination of key indicators
    risk_signal = (
        0.25 * (1 - gpa / 4.0) +
        0.20 * (1 - attendance_pct / 100) +
        0.15 * (missing_assignments / 10) +
        0.15 * (failed_subjects / 6) +
        0.10 * (consecutive_absences / 20) +
        0.10 * (1 - lms_logins_per_week / 20) +
        0.05 * np.where(performance_trend == -1, 1, 0)
    )
    # Add noise + threshold at 0.35 (so ~30-35% of students are at risk)
    prob_at_risk = 1 / (1 + np.exp(-8 * (risk_signal - 0.35)))
    at_risk = np.random.binomial(1, prob_at_risk).astype(int)

    # Continuous risk score (0-100) for storing/display
    risk_score = np.clip(risk_signal * 120 + np.random.normal(0, 5, n), 0, 100)

    df = pd.DataFrame({
        "student_id": [f"STU{str(i).zfill(4)}" for i in range(1, n + 1)],
        "gpa": np.round(gpa, 2),
        "internal_marks": np.round(internal_marks, 1),
        "assessment_avg": np.round(assessment_avg, 1),
        "failed_subjects": failed_subjects,
        "performance_trend": performance_trend,
        "attendance_pct": np.round(attendance_pct, 1),
        "consecutive_absences": consecutive_absences,
        "attendance_trend": attendance_trend,
        "total_assignments": total_assignments,
        "missing_assignments": missing_assignments,
        "late_submissions": late_submissions,
        "incomplete_assignments": incomplete_assignments,
        "lms_logins_per_week": np.round(lms_logins_per_week, 1),
        "participation_score": np.round(participation_score, 1),
        "prior_failures": prior_failures,
        "has_backlogs": has_backlogs,
        "prior_risk_flag": prior_risk_flag,
        "past_interventions": past_interventions,
        "intervention_success_rate": np.round(intervention_success_rate, 2),
        "risk_score": np.round(risk_score, 1),
        "at_risk": at_risk,
    })

    return df


if __name__ == "__main__":
    out_dir = Path(__file__).parent / "data"
    out_dir.mkdir(exist_ok=True)

    df = generate_students(N)
    out_path = out_dir / "students.csv"
    df.to_csv(out_path, index=False)

    print(f"✅ Generated {len(df)} synthetic students → {out_path}")
    print(f"   At-risk: {df['at_risk'].sum()} ({df['at_risk'].mean()*100:.1f}%)")
    print(f"   Features: {[c for c in df.columns if c not in ['student_id','at_risk','risk_score']]}")
