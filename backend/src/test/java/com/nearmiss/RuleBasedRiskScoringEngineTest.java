package com.nearmiss;

import com.nearmiss.dto.ReportDtos.RiskScoreResult;
import com.nearmiss.model.HazardCategory;
import com.nearmiss.model.enums.ExposureLevel;
import com.nearmiss.model.enums.PotentialImpact;
import com.nearmiss.model.enums.RiskLevel;
import com.nearmiss.model.enums.SeverityLevel;
import com.nearmiss.service.RuleBasedRiskScoringEngine;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class RuleBasedRiskScoringEngineTest {

    private final RuleBasedRiskScoringEngine engine = new RuleBasedRiskScoringEngine();

    @Test
    void criticalElectricalHazardScoresCritical() {
        HazardCategory electrical = new HazardCategory();
        electrical.setName("Electrical Hazards");
        electrical.setBaseRiskWeight(30);

        RiskScoreResult res = engine.evaluate(
                electrical, SeverityLevel.CRITICAL, PotentialImpact.SEVERE, ExposureLevel.VERY_HIGH
        );

        assertEquals(100, res.score());
        assertEquals(RiskLevel.CRITICAL, res.riskLevel());
        assertTrue(res.breakdown().contains("Electrical Hazards"));
    }

    @Test
    void minorLowExposureOtherHazardScoresLow() {
        HazardCategory other = new HazardCategory();
        other.setName("Other Hazards");
        other.setBaseRiskWeight(14);

        RiskScoreResult res = engine.evaluate(
                other, SeverityLevel.LOW, PotentialImpact.MINOR, ExposureLevel.LOW
        );

        assertEquals(32, res.score());
        assertEquals(RiskLevel.LOW, res.riskLevel());
    }

    @Test
    void moderateRoadHazardScoresMedium() {
        HazardCategory road = new HazardCategory();
        road.setName("Road Damage");
        road.setBaseRiskWeight(20);

        RiskScoreResult res = engine.evaluate(
                road, SeverityLevel.MEDIUM, PotentialImpact.MODERATE, ExposureLevel.MEDIUM
        );

        assertEquals(57, res.score());
        assertEquals(RiskLevel.MEDIUM, res.riskLevel());
    }
}
