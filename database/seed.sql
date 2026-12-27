-- ============================================================
-- NEARMISS Sample Seed Data (Reference SQL)
-- Note: On first Spring Boot startup, DataInitializer also seeds
-- demo users with live BCrypt password hashes, categories, 12
-- multi-month reports, uploaded sample inspection photos,
-- assignments, status histories, and notifications automatically
-- whenever the database is empty.
--
-- Demo Accounts created by DataInitializer:
--   Admin:   admin@nearmiss.gov   / Admin@123
--   Citizen: priya@nearmiss.org   / Citizen@123
--   Citizen: rohan@nearmiss.org   / Citizen@123
--   Citizen: ananya@nearmiss.org  / Citizen@123
-- ============================================================

USE nearmiss_db;

INSERT IGNORE INTO hazard_categories (name, description, base_risk_weight, default_department, icon_name) VALUES
('Road Damage', 'Potholes, collapsed asphalt, faded crossings, and hazardous road debris.', 20, 'Public Works & Roads Department', 'construction'),
('Electrical Hazards', 'Exposed wiring, damaged junction boxes, fallen live cables, or sparking poles.', 30, 'Municipal Electrical Safety Division', 'zap'),
('Drainage Hazards', 'Open manholes, broken storm grates, flooded intersections, and clogged culverts.', 22, 'Water & Stormwater Management', 'droplets'),
('Building Damage', 'Cracked facades, loose masonry, unstable scaffolding, or structural leaning.', 28, 'Structural Safety & Building Control', 'building-2'),
('Fire Hazards', 'Blocked emergency exits, flammable waste accumulation, gas leaks, or dry brush near utilities.', 30, 'Fire & Emergency Prevention Bureau', 'flame'),
('Streetlight Failures', 'Dark intersections, leaning lamp posts, or flickering high-traffic crosswalk lighting.', 16, 'Street Lighting & Traffic Engineering', 'lightbulb-off'),
('Public Infrastructure Damage', 'Broken railings, damaged footbridges, unsafe bus shelters, or sinkholes on walkways.', 22, 'Civic Infrastructure Maintenance', 'shield-alert'),
('Other Hazards', 'General public safety concerns that do not fall strictly into the standard categories.', 14, 'General Municipal Response Unit', 'alert-triangle');
