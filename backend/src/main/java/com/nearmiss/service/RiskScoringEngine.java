package com.nearmiss.service;

import com.nearmiss.dto.ReportDtos.RiskScoreResult;
import com.nearmiss.model.HazardCategory;
import com.nearmiss.model.enums.ExposureLevel;
import com.nearmiss.model.enums.PotentialImpact;
import com.nearmiss.model.enums.SeverityLevel;

/**
 * Modular risk scoring contract.
 * Replace or supplement the rule-based implementation with an ML-backed bean
 * without changing controllers or report persistence logic.
 */
public interface RiskScoringEngine {
    RiskScoreResult evaluate(
            HazardCategory category,
            SeverityLevel severity,
            PotentialImpact potentialImpact,
            ExposureLevel exposureLevel
    );
}
