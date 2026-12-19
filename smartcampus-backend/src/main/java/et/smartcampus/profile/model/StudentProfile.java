package et.smartcampus.profile.model;

import et.smartcampus.academic.model.Department;
import et.smartcampus.academic.model.Faculty;
import et.smartcampus.academic.model.University;
import et.smartcampus.user.model.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "student_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "university_id")
    private University university;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "faculty_id")
    private Faculty faculty;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private Department department;

    @Column(name = "academic_year", nullable = false)
    @Builder.Default
    private int academicYear = 1;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(name = "avatar_url", length = 500)
    private String avatarUrl;

    @Column(name = "courses_studying", columnDefinition = "TEXT")
    private String coursesStudying;

    @Column(name = "experience_summary", columnDefinition = "TEXT")
    private String experienceSummary;

    @Builder.Default
    private String languages = "English, Amharic";

    @Column(name = "mentoring_available", nullable = false)
    @Builder.Default
    private boolean mentoringAvailable = false;

    @Column(name = "connection_count", nullable = false)
    @Builder.Default
    private int connectionCount = 0;

    @Column(name = "reputation_points", nullable = false)
    @Builder.Default
    private int reputationPoints = 0;

    @Enumerated(EnumType.STRING)
    @Column(name = "verification_status", nullable = false, length = 30)
    @Builder.Default
    private VerificationStatus verificationStatus = VerificationStatus.UNVERIFIED;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    @Builder.Default
    private ProfileVisibility visibility = ProfileVisibility.PUBLIC;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
