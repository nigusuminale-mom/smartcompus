package et.smartcampus.project.dto;

import et.smartcampus.project.model.ApplicationStatus;
import et.smartcampus.project.model.ProjectStatus;
import jakarta.validation.constraints.*;

import java.time.Instant;
import java.util.UUID;

public class ProjectDtos {

    public record CreateProjectRequest(

            @NotBlank
            @Size(max = 200)
            String title,

            @NotBlank
            @Size(max = 10000)
            String summary,

            @NotBlank
            @Size(max = 500)
            String neededRoles,

            @Size(max = 500)
            String requiredSkills

    ) {}

    public record UpdateProjectRequest(

            @NotBlank
            @Size(max = 200)
            String title,

            @NotBlank
            @Size(max = 10000)
            String summary,

            @NotBlank
            @Size(max = 500)
            String neededRoles,

            @Size(max = 500)
            String requiredSkills,

            @NotNull
            ProjectStatus status

    ) {}

    public record ApplyProjectRequest(

            @NotBlank
            @Size(max = 100)
            String roleTitle,

            @Size(max = 500)
            String applicationNote

    ) {}

    public record ReviewApplicationRequest(

            @NotNull
            ApplicationStatus status

    ) {}

    public record ProjectResponse(
            UUID id,
            String title,
            String summary,
            String neededRoles,
            String requiredSkills,
            ProjectStatus status,
            int memberCount,
            UUID ownerId,
            String ownerName,
            boolean owner,
            ApplicationStatus myApplicationStatus,
            Instant createdAt
    ) {}

    public record ProjectMemberResponse(
            UUID projectId,
            UUID userId,
            String fullName,
            String roleTitle,
            String applicationNote,
            ApplicationStatus status,
            Instant joinedAt
    ) {}
}
