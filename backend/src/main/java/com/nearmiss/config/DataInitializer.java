package com.nearmiss.config;

import com.nearmiss.dto.ReportDtos.RiskScoreResult;
import com.nearmiss.model.*;
import com.nearmiss.model.enums.*;
import com.nearmiss.repository.*;
import com.nearmiss.service.FileStorageService;
import com.nearmiss.service.RiskScoringEngine;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final boolean seedEnabled;
    private final UserRepository userRepository;
    private final HazardCategoryRepository categoryRepository;
    private final ReportRepository reportRepository;
    private final ReportImageRepository imageRepository;
    private final ReportAssignmentRepository assignmentRepository;
    private final ReportStatusHistoryRepository historyRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;
    private final RiskScoringEngine riskScoringEngine;
    private final FileStorageService fileStorageService;

    public DataInitializer(
            @Value("${app.seed.enabled:true}") boolean seedEnabled,
            UserRepository userRepository,
            HazardCategoryRepository categoryRepository,
            ReportRepository reportRepository,
            ReportImageRepository imageRepository,
            ReportAssignmentRepository assignmentRepository,
            ReportStatusHistoryRepository historyRepository,
            NotificationRepository notificationRepository,
            PasswordEncoder passwordEncoder,
            RiskScoringEngine riskScoringEngine,
            FileStorageService fileStorageService) {
        this.seedEnabled = seedEnabled;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.reportRepository = reportRepository;
        this.imageRepository = imageRepository;
        this.assignmentRepository = assignmentRepository;
        this.historyRepository = historyRepository;
        this.notificationRepository = notificationRepository;
        this.passwordEncoder = passwordEncoder;
        this.riskScoringEngine = riskScoringEngine;
        this.fileStorageService = fileStorageService;
    }

@Override
@Transactional
public void run(String... args) {
    Map<String, HazardCategory> categories = seedCategories();

    if (!seedEnabled) {
        return;
    }

    boolean databaseAlreadyHasUsers = userRepository.count() > 0;

    User admin = userRepository.findByEmailIgnoreCase("admin@nearmiss.gov")
            .orElseGet(() -> createUser(
                    "Rajesh Mehta",
                    "admin@nearmiss.gov",
                    "Admin@123",
                    "+91-98200-10001",
                    Role.ADMIN,
                    "Civic Safety Control Room"
            ));

    if (databaseAlreadyHasUsers) {
        log.info("Admin account checked. Existing NEARMISS data preserved.");
        return;
    }

    log.info("Seeding NEARMISS demo users, hazard reports, images, assignments, and notifications...");
        User priya = createUser("Priya Sharma", "priya@nearmiss.org", "Citizen@123", "+91-98450-22110", Role.CITIZEN, null);
        User rohan = createUser("Rohan Verma", "rohan@nearmiss.org", "Citizen@123", "+91-99001-44320", Role.CITIZEN, null);
        User ananya = createUser("Ananya Iyer", "ananya@nearmiss.org", "Citizen@123", "+91-97400-88541", Role.CITIZEN, null);

        LocalDateTime now = LocalDateTime.now();

        // 14 realistic reports spanning the last 6 months, all categories, statuses, and risk levels
        Report r1 = seedReport("NM-2026-EL101", priya, categories.get("Electrical Hazards"),
                "Open high-voltage junction box beside bus stop",
                "The metal door of the municipal electrical junction box near Gate 2 bus shelter is broken open with cracked conduit pipes and exposed insulated wires at pedestrian waist height. Immediate shock risk during rainfall.",
                "MG Road Metro Junction, Sector 4", new BigDecimal("12.9756200"), new BigDecimal("77.6065400"),
                SeverityLevel.CRITICAL, PotentialImpact.SEVERE, ExposureLevel.VERY_HIGH,
                now.minusDays(2), ReportStatus.ASSIGNED, admin,
                "Field inspection confirmed damaged latch and compromised conduit. Priority crew dispatched.",
                "Municipal Electrical Safety Division", "Er. Suresh Nair (Electrical Zone B)",
                LocalDate.now().plusDays(1), "electrical-box.jpg");

        Report r2 = seedReport("NM-2026-RD102", rohan, categories.get("Road Damage"),
                "Deep asphalt cave-in at school crosswalk",
                "A wide, roughly 8-inch deep pothole with crumbling edges has formed directly along the painted zebra crossing outside St. Xavier's Primary School. Two-wheelers swerve sharply into the pedestrian lane.",
                "Residency Road Crosswalk, Ward 12", new BigDecimal("12.9715987"), new BigDecimal("77.5945627"),
                SeverityLevel.HIGH, PotentialImpact.MAJOR, ExposureLevel.VERY_HIGH,
                now.minusDays(5), ReportStatus.IN_PROGRESS, admin,
                "Cold-mix temporary patch laid; full hot-mix resurfacing scheduled overnight.",
                "Public Works & Roads Department", "K. Deshmukh (Asphalt Team 3)",
                LocalDate.now().plusDays(2), "road-pothole.jpg");

        Report r3 = seedReport("NM-2026-DR103", priya, categories.get("Drainage Hazards"),
                "Fractured concrete curb and recessed storm grate",
                "The concrete apron surrounding the roadside stormwater grate has fractured and sunk nearly 4 inches, creating a sharp edge that traps bicycle tires and collects standing water.",
                "Indiranagar 12th Main Corner", new BigDecimal("12.9783692"), new BigDecimal("77.6408356"),
                SeverityLevel.MEDIUM, PotentialImpact.MODERATE, ExposureLevel.HIGH,
                now.minusDays(9), ReportStatus.VERIFIED, admin,
                "Verified via site photo. Waiting for precast slab batch allocation.",
                null, null, null, "drainage-grate.jpg");

        Report r4 = seedReport("NM-2026-SL104", ananya, categories.get("Streetlight Failures"),
                "Leaning streetlight pole with dead fixture",
                "A buckled steel streetlight pole leans over the pedestrian footpath after a minor vehicle scrape. The luminaire is completely dark at dusk, leaving the intersection corner unlit.",
                "Church Street West Sidewalk", new BigDecimal("12.9749800"), new BigDecimal("77.6033100"),
                SeverityLevel.HIGH, PotentialImpact.MAJOR, ExposureLevel.HIGH,
                now.minusDays(14), ReportStatus.UNDER_REVIEW, admin,
                "Structural pole inspection assigned to night patrol team.",
                null, null, null, "streetlight-leaning.jpg");

        seedReport("NM-2026-FR105", rohan, categories.get("Fire Hazards"),
                "Blocked emergency fire exit at community market",
                "Scrap wooden crates and packaging cardboard are stacked directly across the rear fire exit corridor of the municipal vegetable market, obstructing evacuation.",
                "KR Market East Wing Corridor", new BigDecimal("12.9631200"), new BigDecimal("77.5772900"),
                SeverityLevel.CRITICAL, PotentialImpact.SEVERE, ExposureLevel.HIGH,
                now.minusDays(1), ReportStatus.PENDING, admin, null,
                null, null, null, null);

        seedReport("NM-2026-BD106", ananya, categories.get("Building Damage"),
                "Loose facade plaster above pharmacy walkway",
                "Large cracks and spalling concrete chunks appear on the second-floor overhang above the ground-floor public arcade. Small debris fell during last night's breeze.",
                "Jayanagar 4th Block Shopping Complex", new BigDecimal("12.9250070"), new BigDecimal("77.5938028"),
                SeverityLevel.HIGH, PotentialImpact.SEVERE, ExposureLevel.HIGH,
                now.minusDays(19), ReportStatus.RESOLVED, admin,
                "Loose masonry cleared and protective steel netting installed.",
                "Structural Safety & Building Control", "Dr. V. Kulkarni (Structural Inspector)",
                LocalDate.now().minusDays(10), null);

        seedReport("NM-2026-PI107", priya, categories.get("Public Infrastructure Damage"),
                "Missing guardrail section on footbridge ramp",
                "Approximately 2 meters of steel handrail are missing on the descending ramp of the pedestrian skywalk, posing a fall hazard for seniors and children.",
                "Hebbal Outer Ring Skywalk Ramp", new BigDecimal("13.0357700"), new BigDecimal("77.5970200"),
                SeverityLevel.HIGH, PotentialImpact.MAJOR, ExposureLevel.HIGH,
                now.minusMonths(1).minusDays(4), ReportStatus.RESOLVED, admin,
                "Fabricated replacement rail welded and safety painted.",
                "Civic Infrastructure Maintenance", "M. Srinivas (Bridge Unit)",
                LocalDate.now().minusDays(20), null);

        seedReport("NM-2026-OT108", rohan, categories.get("Other Hazards"),
                "Overhanging dead tree branch above cycle lane",
                "A heavy cracked tree limb hangs low across the dedicated morning cycle track and looks likely to snap during gusty winds.",
                "Cubbon Park Perimeter Gate 5", new BigDecimal("12.9763400"), new BigDecimal("77.5929100"),
                SeverityLevel.LOW, PotentialImpact.MODERATE, ExposureLevel.MEDIUM,
                now.minusMonths(1).minusDays(15), ReportStatus.RESOLVED, admin,
                "Arborist crew trimmed and removed the hazardous limb.",
                "General Municipal Response Unit", "Horticulture Response Squad",
                LocalDate.now().minusDays(32), null);

        seedReport("NM-2026-RD109", ananya, categories.get("Road Damage"),
                "Uneven metal trench plate slipping under buses",
                "Temporary steel road plate covering utility work shifts several centimeters whenever heavy buses pass over, leaving an exposed drop gap.",
                "Koramangala 80 Feet Road", new BigDecimal("12.9351929"), new BigDecimal("77.6244807"),
                SeverityLevel.MEDIUM, PotentialImpact.MODERATE, ExposureLevel.HIGH,
                now.minusMonths(2).minusDays(6), ReportStatus.RESOLVED, admin,
                "Plate pinned and beveled with cold asphalt ramps.",
                "Public Works & Roads Department", "Road Maintenance Squad 2",
                LocalDate.now().minusDays(52), null);

        seedReport("NM-2026-DR110", priya, categories.get("Drainage Hazards"),
                "Recurring storm overflow near underpass entry",
                "Clogged drainage inlets leave knee-deep standing water after brief showers, hiding the raised divider kerb from approaching commuters.",
                "Silk Board Service Underpass", new BigDecimal("12.9172200"), new BigDecimal("77.6228600"),
                SeverityLevel.HIGH, PotentialImpact.MAJOR, ExposureLevel.VERY_HIGH,
                now.minusMonths(2).minusDays(18), ReportStatus.RESOLVED, admin,
                "Desilted culvert chambers and installed debris screens.",
                "Water & Stormwater Management", "R. Gowda (Drainage South)",
                LocalDate.now().minusDays(64), null);

        seedReport("NM-2026-EL111", rohan, categories.get("Electrical Hazards"),
                "Low-hanging service cable across residential lane",
                "A bundle of overhead cables sags low enough for tall delivery vans to snag near the corner turn.",
                "Malleswaram 8th Cross Lane", new BigDecimal("13.0031400"), new BigDecimal("77.5643100"),
                SeverityLevel.MEDIUM, PotentialImpact.MODERATE, ExposureLevel.MEDIUM,
                now.minusMonths(3).minusDays(8), ReportStatus.RESOLVED, admin,
                "Cables re-tensioned and insulated brackets replaced.",
                "Municipal Electrical Safety Division", "Line Team North",
                LocalDate.now().minusDays(82), null);

        seedReport("NM-2026-SL112", ananya, categories.get("Streetlight Failures"),
                "Three consecutive lamps out along park jogging path",
                "Dark stretch along the eastern walkway impairs visibility after 6:30 PM; tripping risk due to uneven paving stones.",
                "Ulsoor Lake East Promenade", new BigDecimal("12.9817100"), new BigDecimal("77.6285100"),
                SeverityLevel.LOW, PotentialImpact.MINOR, ExposureLevel.MEDIUM,
                now.minusMonths(3).minusDays(22), ReportStatus.REJECTED, admin,
                "Duplicate submission consolidated under park lighting upgrade ticket #NM-2026-PRK08.",
                null, null, null, null);

        seedReport("NM-2026-PI113", priya, categories.get("Public Infrastructure Damage"),
                "Cracked glass panel in crowded bus shelter",
                "Tempered side glass panel in the westbound bus shelter has shattered into a spiderweb pattern and could collapse with vibration.",
                "Whitefield Main Bus Bay", new BigDecimal("12.9698196"), new BigDecimal("77.7499721"),
                SeverityLevel.MEDIUM, PotentialImpact.MAJOR, ExposureLevel.HIGH,
                now.minusMonths(4).minusDays(10), ReportStatus.IN_PROGRESS, admin,
                "Area taped off; replacement acrylic panel being fabricated.",
                "Civic Infrastructure Maintenance", "Transit Shelter Crew",
                LocalDate.now().plusDays(4), null);

        seedReport("NM-2026-BD114", rohan, categories.get("Building Damage"),
                "Tilted temporary scaffolding protruding onto footpath",
                "Unbraced bamboo and steel scaffolding leans slightly over the busy corner sidewalk without overhead catch netting.",
                "Brigade Road North Alley", new BigDecimal("12.9718900"), new BigDecimal("77.6074400"),
                SeverityLevel.CRITICAL, PotentialImpact.SEVERE, ExposureLevel.VERY_HIGH,
                now.minusMonths(5).minusDays(5), ReportStatus.RESOLVED, admin,
                "Contractor issued safety notice; scaffolding dismantled and re-erected with full netting.",
                "Structural Safety & Building Control", "Zone A Compliance Officer",
                LocalDate.now().minusMonths(4), null);

        // Seed realistic notifications
        saveNotification(priya, r1, "Report Assigned: " + r1.getReportCode(),
                "Your critical electrical hazard report has been assigned to Municipal Electrical Safety Division.", NotificationType.REPORT_ASSIGNED, false, now.minusHours(10));
        saveNotification(priya, r3, "Status Updated: " + r3.getReportCode(),
                "Your drainage hazard report has been verified by an administrator and queued for repair.", NotificationType.STATUS_UPDATED, false, now.minusDays(2));
        saveNotification(priya, null, "Welcome to NEARMISS",
                "Thank you for joining our proactive public safety community. Your reports help prevent accidents before they happen.", NotificationType.SYSTEM, true, now.minusDays(25));

        saveNotification(admin, r1, "Urgent CRITICAL Risk Hazard: " + r1.getReportCode(),
                "Open high-voltage junction box beside bus stop scored 96/100 at MG Road Metro Junction.", NotificationType.HIGH_RISK_ALERT, false, now.minusDays(2));
        saveNotification(admin, r2, "Urgent HIGH Risk Hazard: " + r2.getReportCode(),
                "Deep asphalt cave-in at school crosswalk scored 78/100 at Residency Road Crosswalk.", NotificationType.HIGH_RISK_ALERT, false, now.minusDays(4));
        saveNotification(admin, r4, "New Hazard Report: " + r4.getReportCode(),
                "Ananya Iyer reported a leaning streetlight pole with dead fixture on Church Street West Sidewalk.", NotificationType.REPORT_SUBMITTED, true, now.minusDays(14));

        saveNotification(rohan, r2, "Status Updated: " + r2.getReportCode(),
                "Temporary asphalt patch applied. Your report is now In Progress.", NotificationType.STATUS_UPDATED, false, now.minusDays(1));

        log.info("NEARMISS demo seed complete.");
    }

    private Map<String, HazardCategory> seedCategories() {
        Map<String, HazardCategory> map = new LinkedHashMap<>();
        map.put("Road Damage", ensureCategory("Road Damage", "Potholes, collapsed asphalt, faded crossings, and hazardous road debris.", 20, "Public Works & Roads Department", "construction"));
        map.put("Electrical Hazards", ensureCategory("Electrical Hazards", "Exposed wiring, damaged junction boxes, fallen live cables, or sparking poles.", 30, "Municipal Electrical Safety Division", "zap"));
        map.put("Drainage Hazards", ensureCategory("Drainage Hazards", "Open manholes, broken storm grates, flooded intersections, and clogged culverts.", 22, "Water & Stormwater Management", "droplets"));
        map.put("Building Damage", ensureCategory("Building Damage", "Cracked facades, loose masonry, unstable scaffolding, or structural leaning.", 28, "Structural Safety & Building Control", "building-2"));
        map.put("Fire Hazards", ensureCategory("Fire Hazards", "Blocked emergency exits, flammable waste accumulation, gas leaks, or dry brush near utilities.", 30, "Fire & Emergency Prevention Bureau", "flame"));
        map.put("Streetlight Failures", ensureCategory("Streetlight Failures", "Dark intersections, leaning lamp posts, or flickering high-traffic crosswalk lighting.", 16, "Street Lighting & Traffic Engineering", "lightbulb-off"));
        map.put("Public Infrastructure Damage", ensureCategory("Public Infrastructure Damage", "Broken railings, damaged footbridges, unsafe bus shelters, or sinkholes on walkways.", 22, "Civic Infrastructure Maintenance", "shield-alert"));
        map.put("Other Hazards", ensureCategory("Other Hazards", "General public safety concerns that do not fall strictly into the standard categories.", 14, "General Municipal Response Unit", "alert-triangle"));
        return map;
    }

    private HazardCategory ensureCategory(String name, String desc, int weight, String dept, String icon) {
        return categoryRepository.findByNameIgnoreCase(name).orElseGet(() -> {
            HazardCategory c = new HazardCategory();
            c.setName(name);
            c.setDescription(desc);
            c.setBaseRiskWeight(weight);
            c.setDefaultDepartment(dept);
            c.setIconName(icon);
            c.setIsActive(true);
            return categoryRepository.save(c);
        });
    }

    private User createUser(String name, String email, String rawPass, String phone, Role role, String dept) {
        User u = new User();
        u.setFullName(name);
        u.setEmail(email);
        u.setPasswordHash(passwordEncoder.encode(rawPass));
        u.setPhone(phone);
        u.setRole(role);
        u.setDepartment(dept);
        u.setIsActive(true);
        return userRepository.save(u);
    }

    private Report seedReport(
            String code, User reporter, HazardCategory category, String title, String desc,
            String location, BigDecimal lat, BigDecimal lng,
            SeverityLevel severity, PotentialImpact impact, ExposureLevel exposure,
            LocalDateTime createdAt, ReportStatus status, User admin, String adminNotes,
            String deptName, String contact, LocalDate targetDate, String seedImageFile) {

        RiskScoreResult risk = riskScoringEngine.evaluate(category, severity, impact, exposure);
        Report r = new Report();
        r.setReportCode(code);
        r.setUser(reporter);
        r.setCategory(category);
        r.setTitle(title);
        r.setDescription(desc);
        r.setLocation(location);
        r.setLatitude(lat);
        r.setLongitude(lng);
        r.setSeverity(severity);
        r.setPotentialImpact(impact);
        r.setExposureLevel(exposure);
        r.setIncidentDateTime(createdAt.minusHours(3));
        r.setRiskScore(risk.score());
        r.setRiskLevel(risk.riskLevel());
        r.setRiskBreakdown(risk.breakdown());
        r.setStatus(status);
        r.setAdminNotes(adminNotes);
        r.setCreatedAt(createdAt);
        if (status == ReportStatus.RESOLVED) {
            r.setResolvedAt(createdAt.plusDays(6));
        }
        r = reportRepository.save(r);

        // Attach generated seed image if present on disk
        if (seedImageFile != null && fileStorageService.seedFileExists(seedImageFile)) {
            ReportImage img = new ReportImage();
            img.setReport(r);
            img.setFileName(seedImageFile);
            img.setOriginalName(seedImageFile);
            img.setContentType("image/jpeg");
            img.setFileSize(fileStorageService.seedFileSize(seedImageFile));
            img.setFilePath("seed/" + seedImageFile);
            img.setUploadedAt(createdAt);
            imageRepository.save(img);
        }

        // Initial submission history
        saveHistory(r, null, ReportStatus.PENDING, reporter, "Hazard report submitted by citizen.", createdAt);

        if (status != ReportStatus.PENDING) {
            saveHistory(r, ReportStatus.PENDING, ReportStatus.UNDER_REVIEW, admin, "Report opened for initial triage.", createdAt.plusHours(5));
        }
        if (status == ReportStatus.VERIFIED || status == ReportStatus.ASSIGNED || status == ReportStatus.IN_PROGRESS || status == ReportStatus.RESOLVED) {
            saveHistory(r, ReportStatus.UNDER_REVIEW, ReportStatus.VERIFIED, admin, "Hazard verified against location and photographic evidence.", createdAt.plusDays(1));
        }
        if (deptName != null) {
            ReportAssignment a = new ReportAssignment();
            a.setReport(r);
            a.setDepartmentName(deptName);
            a.setAssignedBy(admin);
            a.setAssignedToContact(contact);
            a.setPriority(SeverityLevel.valueOf(risk.riskLevel().name()));
            a.setTargetResolutionDate(targetDate);
            a.setNotes(adminNotes);
            a.setAssignedAt(createdAt.plusDays(1).plusHours(2));
            assignmentRepository.save(a);
            if (status == ReportStatus.ASSIGNED || status == ReportStatus.IN_PROGRESS || status == ReportStatus.RESOLVED) {
                saveHistory(r, ReportStatus.VERIFIED, ReportStatus.ASSIGNED, admin, "Assigned to " + deptName + ".", createdAt.plusDays(1).plusHours(2));
            }
        }
        if (status == ReportStatus.IN_PROGRESS || status == ReportStatus.RESOLVED) {
            saveHistory(r, ReportStatus.ASSIGNED, ReportStatus.IN_PROGRESS, admin, "Maintenance crew mobilized on site.", createdAt.plusDays(2));
        }
        if (status == ReportStatus.RESOLVED) {
            saveHistory(r, ReportStatus.IN_PROGRESS, ReportStatus.RESOLVED, admin, adminNotes != null ? adminNotes : "Hazard resolved and site cleared.", createdAt.plusDays(6));
        }
        if (status == ReportStatus.REJECTED) {
            saveHistory(r, ReportStatus.UNDER_REVIEW, ReportStatus.REJECTED, admin, adminNotes != null ? adminNotes : "Report rejected during review.", createdAt.plusDays(1));
        }

        return r;
    }

    private void saveHistory(Report r, ReportStatus prev, ReportStatus next, User by, String remarks, LocalDateTime at) {
        ReportStatusHistory h = new ReportStatusHistory();
        h.setReport(r);
        h.setPreviousStatus(prev);
        h.setNewStatus(next);
        h.setChangedBy(by);
        h.setRemarks(remarks);
        h.setChangedAt(at);
        historyRepository.save(h);
    }

    private void saveNotification(User u, Report r, String title, String msg, NotificationType type, boolean isRead, LocalDateTime at) {
        Notification n = new Notification();
        n.setUser(u);
        n.setReport(r);
        n.setTitle(title);
        n.setMessage(msg);
        n.setType(type);
        n.setIsRead(isRead);
        n.setCreatedAt(at);
        notificationRepository.save(n);
    }
}
