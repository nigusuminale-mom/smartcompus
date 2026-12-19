package et.smartcampus.admin.dto;

import et.smartcampus.admin.model.ReportStatus;
import et.smartcampus.profile.model.VerificationStatus;
import et.smartcampus.user.model.RoleName;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class AdminDtos {
    private AdminDtos() {}

    public record CreateReportRequest(
            @NotBlank String targetType,
            @NotNull UUID targetId,
            @NotBlank @Size(max = 255) String reason,
            @Size(max = 2000) String details
    ) {}

    public record ResolveReportRequest(
            @NotNull ReportStatus status,
            @Size(max = 1000) String resolutionNote
    ) {}

    public record ReportResponse(
            UUID id,
            String reporterName,
            String targetType,
            UUID targetId,
            String reason,
            String details,
            ReportStatus status,
            String resolutionNote,
            Instant createdAt
    ) {}

    public record AdminUserResponse(
            UUID id,
            String fullName,
            String email,
            boolean active,
            boolean suspended,
            List<String> roles,
            VerificationStatus verificationStatus,
            Instant createdAt
    ) {}

    public record SuspendUserRequest(boolean suspended, String reason) {}

    public record VerifyUserRequest(@NotNull VerificationStatus status) {}

    public record UpdateRolesRequest(@NotNull List<RoleName> roles) {}

    public record CreateUniversityRequest(
            @NotBlank String name,
            @NotBlank String shortCode,
            @NotBlank String city,
            @NotBlank String region,
            String website
    ) {}

    public record PlatformStatsResponse(
            long totalUsers,
            long totalPosts,
            long totalCommunities,
            long totalUniversities,
            long pendingReports
    ) {}

    public record AuditLogResponse(
            UUID id,
            String actorEmail,
            String action,
            String entityType,
            String entityId,
            String details,
            Instant createdAt
    ) {}
}
