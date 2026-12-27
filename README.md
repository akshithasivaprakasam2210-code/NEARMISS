# NEARMISS — Proactive Public Hazard Reporting & Risk Identification System

A full-stack public safety platform enabling citizens to report potential hazards early, automatically score and classify their risk levels, and allow municipal administrators to verify, assign, and track hazards through resolution.

## Architecture

```text
React.js SPA (Vite + React Router + Axios + Recharts)
        │  HTTP / JSON + multipart/form-data (JWT Bearer)
        ▼
Spring Boot 3.3.5 REST API (Java 21)
  ├── Spring Security + JWT (HS256) + BCrypt
  ├── Jakarta Bean Validation + GlobalExceptionHandler
  ├── Modular RiskScoringEngine (RuleBasedRiskScoringEngine)
  ├── FileStorageService (MIME + magic-byte validation, 5 MB limit)
  └── Spring Data JPA / Hibernate
        │
        ▼
MySQL 8.0 Database (nearmiss_db — 7 normalized tables)
```

## Folder Structure

```text
nearmiss/
├── backend/
│   ├── pom.xml
│   ├── uploads/seed/                  # Documentary sample inspection photos
│   └── src/
│       ├── main/java/com/nearmiss/
│       │   ├── NearmissApplication.java
│       │   ├── config/                # SecurityConfig, DataInitializer
│       │   ├── controller/            # Auth, User, Category, Report, Dashboard, Notification, Admin, File
│       │   ├── dto/                   # AuthDtos, ReportDtos, DashboardDtos
│       │   ├── exception/             # GlobalExceptionHandler, custom exceptions
│       │   ├── model/                 # 7 JPA entities + enums/
│       │   ├── repository/            # 7 Spring Data JPA repositories
│       │   ├── security/              # JwtService, JwtAuthFilter, CustomUserDetailsService, SecurityUtils
│       │   └── service/               # Auth, Report, RiskScoringEngine, RuleBasedRiskScoringEngine,
│       │                              # FileStorage, Notification, Dashboard, Admin, ReportMapper
│       ├── main/resources/
│       │   └── application.properties
│       └── test/java/com/nearmiss/
│           └── RuleBasedRiskScoringEngineTest.java
├── database/
│   ├── schema.sql                     # Full MySQL 8.0 DDL with PKs, FKs, constraints, indexes
│   └── seed.sql                       # Reference SQL for categories & demo account documentation
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js                 # Proxies /api -> http://localhost:8080
    └── src/
        ├── api/                       # axios.js, services.js
        ├── assets/                    # hero-city.jpg
        ├── components/                # AppLayout, ProtectedRoute, StatsGrid, DashboardCharts, CommonUI, ConfirmDialog
        ├── context/                   # AuthContext, ToastContext
        ├── pages/                     # 12 complete pages
        └── utils/                     # formatters.js
```

## Database Schema & Relationships

- **`users` (1) → (N) `reports`**: Each citizen report belongs to one submitting user.
- **`hazard_categories` (1) → (N) `reports`**: Each report references one category carrying a baseline risk weight and default responding department.
- **`reports` (1) → (N) `report_images`**: Up to 5 validated photographs stored per report.
- **`reports` (1) → (N) `report_assignments`**: Tracks department dispatch assignments made by administrators (`assigned_by` → `users.id`).
- **`reports` (1) → (N) `report_status_history`**: Audit log of every status transition with actor (`changed_by` → `users.id`), remarks, and timestamp.
- **`users` (1) → (N) `notifications`** (optional FK to `reports`): Delivers submission confirmations, urgent high/critical risk alerts, assignment notices, and resolution updates.

## Rule-Based Risk Scoring Algorithm (0–100)

Implemented behind the modular `RiskScoringEngine` interface so an ML model can be swapped in later without altering controllers or persistence:

| Factor | Points Range |
|--------|--------------|
| Hazard Category Base Weight | 0 – 30 |
| Reported Severity (`LOW`/`MEDIUM`/`HIGH`/`CRITICAL`) | 10 / 20 / 28 / 35 |
| Potential Impact (`MINOR`/`MODERATE`/`MAJOR`/`SEVERE`) | 5 / 10 / 15 / 20 |
| Exposure / Traffic (`LOW`/`MEDIUM`/`HIGH`/`VERY_HIGH`) | 3 / 7 / 11 / 15 |

- **0–34**: `LOW` Risk
- **35–59**: `MEDIUM` Risk
- **60–79**: `HIGH` Risk
- **80–100**: `CRITICAL` Risk

## REST API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register a new citizen account |
| POST | `/api/auth/login` | Public | Authenticate and receive JWT token |
| GET | `/api/users/me` | Auth | Get current user profile |
| PUT | `/api/users/me` | Auth | Update full name and phone |
| GET | `/api/categories` | Public | List active hazard categories |
| GET | `/api/dashboard/public-summary` | Public | Live landing page DB metrics |
| GET | `/api/dashboard/user` | Auth | Citizen dashboard KPIs & 4 chart datasets |
| GET | `/api/dashboard/admin` | Admin | System-wide KPIs & 4 chart datasets |
| POST | `/api/reports/risk-preview` | Auth | Preview rule-based risk score before submitting |
| POST | `/api/reports` | Auth | Submit report (JSON or `multipart/form-data` with images) |
| POST | `/api/reports/{id}/images` | Owner/Admin | Upload additional images (JPEG/PNG/WebP, max 5 MB) |
| GET | `/api/reports/my` | Auth | List current user's reports with search/filters |
| GET | `/api/reports/{id}` | Owner/Admin | View report detail, photos, assignments & history |
| GET | `/api/files/{filename}` | Public | Serve validated hazard inspection images |
| GET | `/api/notifications` | Auth | List current user's notifications |
| GET | `/api/notifications/unread-count` | Auth | Unread badge count |
| PATCH | `/api/notifications/{id}/read` | Owner | Mark notification read |
| PATCH | `/api/notifications/read-all` | Auth | Mark all notifications read |
| GET | `/api/admin/reports` | Admin | List/filter all hazard reports |
| PATCH | `/api/admin/reports/{id}/status` | Admin | Update status, record history & notify citizen |
| POST | `/api/admin/reports/{id}/assign` | Admin | Assign department & notify citizen |
| DELETE | `/api/admin/reports/{id}` | Admin | Delete a hazard report |
| GET | `/api/admin/users` | Admin | List/search registered users with report counts |
| PATCH | `/api/admin/users/{id}/status` | Admin | Activate or deactivate user account |
| PATCH | `/api/admin/users/{id}/role` | Admin | Update user role or department |

## Demo Accounts (Seeded Automatically on Empty DB)

| Role | Email | Password |
|------|-------|----------|
| Administrator | `admin@nearmiss.gov` | `Admin@123` |
| Citizen | `priya@nearmiss.org` | `Citizen@123` |
| Citizen | `rohan@nearmiss.org` | `Citizen@123` |
| Citizen | `ananya@nearmiss.org` | `Citizen@123` |

On first startup against an empty `nearmiss_db`, `DataInitializer` seeds the 8 hazard categories, 4 accounts (with BCrypt hashes), 14 realistic multi-month hazard reports, sample inspection photographs, assignments, status history entries, and notifications.

## Running Locally on Windows

### Prerequisites
- **Java 21 (JDK 21)**
- **Apache Maven 3.9+**
- **Node.js 20+ & npm**
- **MySQL 8.0 Server**

### 1. Set Up MySQL
Open MySQL Workbench or Command Prompt:
```sql
SOURCE C:/path/to/nearmiss/database/schema.sql;

CREATE USER IF NOT EXISTS 'nearmiss_user'@'localhost' IDENTIFIED BY 'Nearmiss@2026';
GRANT ALL PRIVILEGES ON nearmiss_db.* TO 'nearmiss_user'@'localhost';
FLUSH PRIVILEGES;
```
*(Or override `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` via environment variables.)*

### 2. Start the Spring Boot Backend
In Windows PowerShell:
```powershell
cd nearmiss\backend
mvn spring-boot:run
```
Backend runs at **http://localhost:8080**.

### 3. Start the React Frontend
In a second PowerShell window:
```powershell
cd nearmiss\frontend
npm install
npm run dev
```
Frontend runs at **http://localhost:5173** and automatically proxies `/api` requests to port `8080`.

## Running Tests

```bash
# Backend unit tests (risk scoring algorithm)
cd backend
mvn test

# Frontend production build verification
cd frontend
npm run build
```
