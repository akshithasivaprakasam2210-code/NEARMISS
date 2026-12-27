package com.nearmiss.model;

import com.nearmiss.model.enums.SeverityLevel;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "report_assignments")
public class ReportAssignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "report_id", nullable = false)
    private Report report;

    @Column(name = "department_name", nullable = false, length = 140)
    private String departmentName;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "assigned_by", nullable = false)
    private User assignedBy;

    @Column(name = "assigned_to_contact", length = 140)
    private String assignedToContact;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SeverityLevel priority = SeverityLevel.MEDIUM;

    @Column(name = "target_resolution_date")
    private LocalDate targetResolutionDate;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "assigned_at", nullable = false, updatable = false)
    private LocalDateTime assignedAt;

    @PrePersist
    protected void onCreate() {
        if (this.assignedAt == null) this.assignedAt = LocalDateTime.now();
        if (this.priority == null) this.priority = SeverityLevel.MEDIUM;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Report getReport() { return report; }
    public void setReport(Report report) { this.report = report; }

    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }

    public User getAssignedBy() { return assignedBy; }
    public void setAssignedBy(User assignedBy) { this.assignedBy = assignedBy; }

    public String getAssignedToContact() { return assignedToContact; }
    public void setAssignedToContact(String assignedToContact) { this.assignedToContact = assignedToContact; }

    public SeverityLevel getPriority() { return priority; }
    public void setPriority(SeverityLevel priority) { this.priority = priority; }

    public LocalDate getTargetResolutionDate() { return targetResolutionDate; }
    public void setTargetResolutionDate(LocalDate targetResolutionDate) { this.targetResolutionDate = targetResolutionDate; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public LocalDateTime getAssignedAt() { return assignedAt; }
    public void setAssignedAt(LocalDateTime assignedAt) { this.assignedAt = assignedAt; }
}
