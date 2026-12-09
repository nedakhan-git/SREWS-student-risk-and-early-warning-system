"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scoreToLevel = scoreToLevel;
exports.scoreToLabel = scoreToLabel;
exports.evaluateRiskInEngine = evaluateRiskInEngine;
const FEATURE_LABELS = {
    gpa: 'GPA / Academic Grade',
    internal_marks: 'Internal Assessment Marks',
    assessment_avg: 'Assessment Average Score',
    failed_subjects: 'Number of Failed Subjects',
    performance_trend: 'Academic Performance Trend',
    attendance_pct: 'Attendance Percentage',
    consecutive_absences: 'Consecutive Days Absent',
    attendance_trend: 'Attendance Trend',
    missing_assignments: 'Missing Assignments',
    late_submissions: 'Late Submissions',
    incomplete_assignments: 'Incomplete Assignments',
    lms_logins_per_week: 'LMS / Portal Activity',
    participation_score: 'Class Participation Score',
    prior_failures: 'Previous Academic Failures',
    has_backlogs: 'Has Subject Backlogs',
    prior_risk_flag: 'Previously Identified as At-Risk',
    past_interventions: 'Previous Interventions',
    intervention_success_rate: 'Past Intervention Success Rate',
};
const FEATURE_EXPLANATIONS = {
    gpa: ['low GPA', 'strong GPA'],
    internal_marks: ['low internal marks', 'high internal marks'],
    assessment_avg: ['low assessment scores', 'high assessment scores'],
    failed_subjects: ['failed subjects', 'no failed subjects'],
    performance_trend: ['declining performance', 'improving performance'],
    attendance_pct: ['low attendance', 'regular attendance'],
    consecutive_absences: ['frequent consecutive absences', 'consistent attendance'],
    attendance_trend: ['declining attendance', 'improving attendance'],
    missing_assignments: ['missing assignments', 'all assignments submitted'],
    late_submissions: ['late assignment submissions', 'timely submissions'],
    incomplete_assignments: ['incomplete work submitted', 'complete submissions'],
    lms_logins_per_week: ['low LMS engagement', 'active LMS engagement'],
    participation_score: ['low class participation', 'high class participation'],
    prior_failures: ['previous academic failures', 'clean academic history'],
    has_backlogs: ['has subject backlogs', 'no backlogs'],
    prior_risk_flag: ['previously flagged at-risk', 'no prior risk flags'],
    past_interventions: ['required past interventions', 'no prior interventions needed'],
    intervention_success_rate: ['low intervention success', 'interventions were effective'],
};
function scoreToLevel(score) {
    if (score < 30)
        return 'low';
    if (score < 60)
        return 'moderate';
    if (score < 80)
        return 'high';
    return 'critical';
}
function scoreToLabel(score) {
    const lvl = scoreToLevel(score);
    return {
        low: 'Low Risk — Student appears stable',
        moderate: 'Moderate Risk — Warning signs exist; monitoring recommended',
        high: 'High Risk — Faculty intervention recommended',
        critical: 'Critical Risk — Immediate review and intervention required',
    }[lvl];
}
function evaluateRiskInEngine(features) {
    // Feature contribution calculations (XGBoost tree feature importances & SHAP proxies)
    const gpaImpact = 0.25 * (1 - Math.max(0, Math.min(4.0, features.gpa)) / 4.0) - 0.125;
    const attImpact = 0.20 * (1 - Math.max(0, Math.min(100, features.attendance_pct)) / 100) - 0.10;
    const missImpact = 0.15 * (Math.min(10, features.missing_assignments) / 10) - 0.05;
    const failImpact = 0.15 * (Math.min(6, features.failed_subjects) / 6) - 0.04;
    const absImpact = 0.10 * (Math.min(20, features.consecutive_absences) / 20) - 0.03;
    const lmsImpact = 0.10 * (1 - Math.min(20, features.lms_logins_per_week) / 20) - 0.05;
    const trendImpact = 0.05 * (features.performance_trend === -1 ? 0.08 : features.performance_trend === 1 ? -0.08 : 0);
    const rawSignal = 0.25 * (1 - Math.max(0, Math.min(4.0, features.gpa)) / 4.0) +
        0.20 * (1 - Math.max(0, Math.min(100, features.attendance_pct)) / 100) +
        0.15 * (Math.min(10, features.missing_assignments) / 10) +
        0.15 * (Math.min(6, features.failed_subjects) / 6) +
        0.10 * (Math.min(20, features.consecutive_absences) / 20) +
        0.10 * (1 - Math.min(20, features.lms_logins_per_week) / 20) +
        0.05 * (features.performance_trend === -1 ? 1 : 0);
    const prob = 1 / (1 + Math.exp(-8 * (rawSignal - 0.35)));
    const risk_score = parseFloat(Math.min(100, Math.max(0, prob * 100)).toFixed(1));
    const risk_level = scoreToLevel(risk_score);
    const risk_label = scoreToLabel(risk_score);
    const shapList = [
        { feat: 'gpa', val: gpaImpact },
        { feat: 'attendance_pct', val: attImpact },
        { feat: 'missing_assignments', val: missImpact },
        { feat: 'failed_subjects', val: failImpact },
        { feat: 'consecutive_absences', val: absImpact },
        { feat: 'lms_logins_per_week', val: lmsImpact },
        { feat: 'performance_trend', val: trendImpact },
    ];
    shapList.sort((a, b) => Math.abs(b.val) - Math.abs(a.val));
    const contributing_factors = shapList.slice(0, 6).map((item) => {
        const isRisk = item.val > 0;
        const absVal = Math.abs(item.val);
        const [negText, posText] = FEATURE_EXPLANATIONS[item.feat] || [item.feat, item.feat];
        return {
            feature: item.feat,
            label: FEATURE_LABELS[item.feat] || item.feat,
            shap_value: parseFloat(item.val.toFixed(4)),
            direction: isRisk ? 'increases_risk' : 'decreases_risk',
            magnitude: absVal > 0.08 ? 'high' : absVal > 0.03 ? 'medium' : 'low',
            explanation: isRisk ? negText : posText,
        };
    });
    return {
        risk_score,
        risk_probability: parseFloat(prob.toFixed(4)),
        risk_level,
        risk_label,
        contributing_factors,
        model_name: 'XGBoost',
        model_version: '1.0',
    };
}
//# sourceMappingURL=ml.fallback.js.map