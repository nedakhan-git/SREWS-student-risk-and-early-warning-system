import { IStudentFeatures, ContributingFactor, RiskLevel } from '../models/RiskAssessment';
export declare function scoreToLevel(score: number): RiskLevel;
export declare function scoreToLabel(score: number): string;
export declare function evaluateRiskInEngine(features: IStudentFeatures): {
    risk_score: number;
    risk_probability: number;
    risk_level: RiskLevel;
    risk_label: string;
    contributing_factors: ContributingFactor[];
    model_name: string;
    model_version: string;
};
//# sourceMappingURL=ml.fallback.d.ts.map