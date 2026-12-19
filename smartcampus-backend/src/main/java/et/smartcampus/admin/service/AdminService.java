package et.smartcampus.admin.service;

import et.smartcampus.academic.model.University;
import et.smartcampus.academic.repository.UniversityRepository;
import et.smartcampus.admin.dto.AdminDtos.*;
import et.smartcampus.admin.model.AuditLog;
import et.smartcampus.admin.model.Report;
import et.smartcampus.admin.model.ReportStatus;
import et.smartcampus.admin.repository.AuditLogRepository;
import et.smartcampus.admin.repository.ReportRepository;
import et.smartcampus.common.dto.PageResponse;
import et.smartcampus.common.exception.BadRequestException;
import et.smartcampus.common.exception.ResourceNotFoundException;
import et.smartcampus.community.repository.CommunityRepository;
import et.smartcampus.feed.repository.PostRepository;
import et.smartcampus.profile.model.VerificationStatus;
import et.smartcampus.profile.repository.StudentProfileRepository;
import et.smartcampus.user.model.Role;
import et.smartcampus.user.model.User;
import et.smartcampus.user.repository.RoleRepository;
import et.smartcampus.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final ReportRepository reportRepository;
    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final StudentProfileRepository profileRepository;
    private final UniversityRepository universityRepository;
    private final PostRepository postRepository;
    private final CommunityRepository communityRepository;

    @Transactional
    public ReportResponse createReport(UUID reporterId, CreateReportRequest req) {
        User reporter = userRepository.findById(reporterId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Report report = Report.builder()
                .reporter(reporter)
                .targetType(req.targetType().toUpperCase())
                .targetId(req.targetId())
                .reason(req.reason().trim())
                .details(req.details())
                .status(ReportStatus.PENDING)
                .build();
        return toReportResponse(reportRepository.save(report));
    }

    @Transactional(readOnly = true)
    public PageResponse<ReportResponse> listReports(ReportStatus status, int page, int size) {
        var result = status != null
                ? reportRepository.findByStatusOrderByCreatedAtDesc(status, PageRequest.of(page, size))
                : reportRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size));
        return PageResponse.from(result.map(this::toReportResponse));
    }

    @Transactional
    public ReportResponse resolveReport(UUID reportId, UUID reviewerId, ResolveReportRequest req) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found"));
        User reviewer = userRepository.findById(reviewerId)
                .orElseThrow(() -> new ResourceNotFoundException("Reviewer not found"));

        report.setStatus(req.status());
        report.setResolutionNote(req.resolutionNote());
        report.setReviewedBy(reviewer);
        report.setResolvedAt(Instant.now());
        report = reportRepository.save(report);

        logAction(reviewer, "RESOLVE_REPORT", "REPORT", reportId.toString(), "Status: " + req.status());
        return toReportResponse(report);
    }

    @Transactional(readOnly = true)
    public PageResponse<AdminUserResponse> listUsers(String q, int page, int size) {
        return PageResponse.from(userRepository.searchUsers((q == null || q.isBlank()) ? null : q.trim(), PageRequest.of(page, size))
                .map(this::toAdminUserResponse));
    }

    @Transactional
    public AdminUserResponse suspendUser(UUID targetUserId, UUID actorId, SuspendUserRequest req) {
        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        User actor = userRepository.findById(actorId).orElse(null);
        target.setSuspended(req.suspended());
        target.setSuspensionReason(req.reason());
        target = userRepository.save(target);
        logAction(actor, req.suspended() ? "SUSPEND_USER" : "UNSUSPEND_USER", "USER", targetUserId.toString(), req.reason());
        return toAdminUserResponse(target);
    }

    @Transactional
    public AdminUserResponse verifyUser(UUID targetUserId, UUID actorId, VerificationStatus status) {
        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        User actor = userRepository.findById(actorId).orElse(null);
        var profile = profileRepository.findByUserId(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));
        profile.setVerificationStatus(status);
        profileRepository.save(profile);
        logAction(actor, "VERIFY_USER", "USER", targetUserId.toString(), "Status: " + status);
        return toAdminUserResponse(target);
    }

    @Transactional
    public AdminUserResponse updateRoles(UUID targetUserId, UUID actorId, UpdateRolesRequest req) {
        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        User actor = userRepository.findById(actorId).orElse(null);
        Set<Role> roles = new HashSet<>();
        for (var roleName : req.roles()) {
            roles.add(roleRepository.findByName(roleName)
                    .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + roleName)));
        }
        target.setRoles(roles);
        target = userRepository.save(target);
        logAction(actor, "UPDATE_ROLES", "USER", targetUserId.toString(), "Roles: " + req.roles());
        return toAdminUserResponse(target);
    }

    @Transactional
    public University createUniversity(UUID actorId, CreateUniversityRequest req) {
        if (universityRepository.existsByShortCodeIgnoreCase(req.shortCode())) {
            throw new BadRequestException("University short code already exists.");
        }
        User actor = userRepository.findById(actorId).orElse(null);
        University uni = universityRepository.save(University.builder()
                .name(req.name().trim())
                .shortCode(req.shortCode().trim().toUpperCase())
                .city(req.city().trim())
                .region(req.region().trim())
                .website(req.website())
                .active(true)
                .build());
        logAction(actor, "CREATE_UNIVERSITY", "UNIVERSITY", uni.getId().toString(), uni.getName());
        return uni;
    }

    @Transactional(readOnly = true)
    public PlatformStatsResponse getStats() {
        return new PlatformStatsResponse(
                userRepository.count(),
                postRepository.count(),
                communityRepository.count(),
                universityRepository.count(),
                reportRepository.countByStatus(ReportStatus.PENDING)
        );
    }

    @Transactional(readOnly = true)
    public PageResponse<AuditLogResponse> getAuditLogs(int page, int size) {
        return PageResponse.from(auditLogRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size))
                .map(l -> new AuditLogResponse(
                        l.getId(),
                        l.getActor() != null ? l.getActor().getEmail() : "SYSTEM",
                        l.getAction(),
                        l.getEntityType(),
                        l.getEntityId(),
                        l.getDetails(),
                        l.getCreatedAt()
                )));
    }

    private void logAction(User actor, String action, String entityType, String entityId, String details) {
        auditLogRepository.save(AuditLog.builder()
                .actor(actor)
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .details(details)
                .build());
    }

    private ReportResponse toReportResponse(Report r) {
        return new ReportResponse(
                r.getId(),
                r.getReporter().getFullName(),
                r.getTargetType(),
                r.getTargetId(),
                r.getReason(),
                r.getDetails(),
                r.getStatus(),
                r.getResolutionNote(),
                r.getCreatedAt()
        );
    }

    private AdminUserResponse toAdminUserResponse(User u) {
        var verification = profileRepository.findByUserId(u.getId())
                .map(p -> p.getVerificationStatus())
                .orElse(VerificationStatus.UNVERIFIED);
        return new AdminUserResponse(
                u.getId(),
                u.getFullName(),
                u.getEmail(),
                u.isActive(),
                u.isSuspended(),
                u.getRoles().stream().map(r -> r.getName().name()).toList(),
                verification,
                u.getCreatedAt()
        );
    }
}
