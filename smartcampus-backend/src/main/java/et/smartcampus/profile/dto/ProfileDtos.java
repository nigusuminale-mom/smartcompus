package et.smartcampus.profile.dto;

import et.smartcampus.profile.model.ProfileVisibility;
import et.smartcampus.profile.model.VerificationStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.UUID;

public final class ProfileDtos {
    private ProfileDtos() {}

    public record ProfileResponse(
            UUID userId,
            String fullName,
            String email,
            String avatarUrl,
            UUID universityId,
            String universityName,
            String universityShortCode,
            UUID facultyId,
            String facultyName,
            UUID departmentId,
            String departmentName,
            int academicYear,
            String bio,
            String coursesStudying,
            String experienceSummary,
            String languages,
            boolean mentoringAvailable,
            int connectionCount,
            int reputationPoints,
            VerificationStatus verificationStatus,
            ProfileVisibility visibility,
            List<String> roles,
            List<String> skills,
            List<String> interests,
            Integer matchScore,
            String matchReason
    ) {}

    public record UpdateProfileRequest(
            @Size(max = 150) String fullName,
            UUID universityId,
            UUID facultyId,
            UUID departmentId,
            @Min(1) @Max(7) Integer academicYear,
            @Size(max = 2000) String bio,
            @Size(max = 500) String avatarUrl,
            @Size(max = 1000) String coursesStudying,
            @Size(max = 1500) String experienceSummary,
            @Size(max = 255) String languages,
            Boolean mentoringAvailable,
            ProfileVisibility visibility,
            List<UUID> skillIds,
            List<UUID> interestIds
    ) {}
}
