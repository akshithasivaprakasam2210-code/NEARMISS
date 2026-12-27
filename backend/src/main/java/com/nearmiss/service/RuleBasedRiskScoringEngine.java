package com.nearmiss.service;

import com.nearmiss.dto.ReportDtos.RiskScoreResult;
import com.nearmiss.model.HazardCategory;
import com.nearmiss.model.enums.ExposureLevel;
import com.nearmiss.model.enums.PotentialImpact;
import com.nearmiss.model.enums.RiskLevel;
import com.nearmiss.model.enums.SeverityLevel;
import org.springframework.stereotype.Service;

/**
 * Transparent rule-based risk scoring engine (0–100 scale):
 *  - Hazard Category Base Weight: 0–30 points
 *  - Reported Severity:           10–35 points
 *  - Potential Impact:             5–20 points
 *  - Exposure / Public Traffic:    3–15 points
 *
 * Classification thresholds:
 *  - 0–34  : LOW
 *  - 35–59 : MEDIUM
 *  - 60–79 : HIGH
 *  - 80–100: CRITICAL
 */
@Service
public class RuleBasedRiskScoringEngine implements RiskScoringEngine {

    @Override
    public RiskScoreResult evaluate(
            HazardCategory category,
            SeverityLevel severity,
            PotentialImpact potentialImpact,
            ExposureLevel exposureLevel) {

        PotentialImpact impact = potentialImpact != null ? potentialImpact : PotentialImpact.MODERATE;
        ExposureLevel exposure = exposureLevel != null ? exposureLevel : ExposureLevel.MEDIUM;

        int categoryScore = Math.min(30, Math.max(0, category.getBaseRiskWeight()));

        int severityScore = switch (severity) {
            case LOW -> 10;
            case MEDIUM -> 20;
            case HIGH -> 28;
            case CRITICAL -> 35;
        };

        int impactScore = switch (impact) {
            case MINOR -> 5;
            case MODERATE -> 10;
            case MAJOR -> 15;
            case SEVERE -> 20;
        };

        int exposureScore = switch (exposure) {
            case LOW -> 3;
            case MEDIUM -> 7;
            case HIGH -> 11;
            case VERY_HIGH -> 15;
        };

        int total = Math.min(100, Math.max(0, categoryScore + severityScore + impactScore + exposureScore));

        RiskLevel riskLevel;
        if (total >= 80) {
            riskLevel = RiskLevel.CRITICAL;
        } else if (total >= 60) {
            riskLevel = RiskLevel.HIGH;
        } else if (total >= 35) {
            riskLevel = RiskLevel.MEDIUM;
        } else {
            riskLevel = RiskLevel.LOW;
        }

        String breakdown = String.format(
                "Category (%s): %d/30 | Severity (%s): %d/35 | Impact (%s): %d/20 | Exposure (%s): %d/15 => Total: %d/100",
                category.getName(), categoryScore,
                severity.name(), severityScore,
                impact.name(), impactScore,
                exposure.name(), exposureScore,
                total
        );

        return new RiskScoreResult(total, riskLevel, categoryScore, severityScore, impactScore, exposureScore, breakdown);
    }
}
