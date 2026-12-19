package et.smartcampus.community.dto;

import et.smartcampus.community.model.CommunityType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public final class CommunityDtos {
    private CommunityDtos() {}

    public record CreateCommunityRequest(
            @NotBlank @Size(min = 3, max = 150) String name,
            @NotNull CommunityType type,
            @NotBlank @Size(max = 2000) String description,
            @Size(max = 2000) String rules,
            UUID universityId,
            UUID departmentId
    ) {}

    public record CommunityResponse(
            UUID id,
            String name,
            String slug,
            CommunityType type,
            String description,
            String rules,
            String universityName,
            String departmentName,
            int memberCount,
            boolean joined,
            Instant createdAt
    ) {}
}
