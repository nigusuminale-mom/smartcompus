package et.smartcampus.project.service;

import java.util.UUID;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import et.smartcampus.common.dto.PageResponse;
import et.smartcampus.common.exception.BadRequestException;
import et.smartcampus.common.exception.ForbiddenException;
import et.smartcampus.common.exception.ResourceNotFoundException;
import et.smartcampus.project.dto.ProjectDtos.ApplyProjectRequest;
import et.smartcampus.project.dto.ProjectDtos.CreateProjectRequest;
import et.smartcampus.project.dto.ProjectDtos.ProjectMemberResponse;
import et.smartcampus.project.dto.ProjectDtos.ProjectResponse;
import et.smartcampus.project.dto.ProjectDtos.ReviewApplicationRequest;
import et.smartcampus.project.dto.ProjectDtos.UpdateProjectRequest;
import et.smartcampus.project.model.ApplicationStatus;
import et.smartcampus.project.model.Project;
import et.smartcampus.project.model.ProjectMember;
import et.smartcampus.project.model.ProjectMemberId;
import et.smartcampus.project.model.ProjectStatus;
import et.smartcampus.project.repository.ProjectMemberRepository;
import et.smartcampus.project.repository.ProjectRepository;
import et.smartcampus.user.model.User;
import et.smartcampus.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository memberRepository;
    private final UserRepository userRepository;

    // Create a new project

    @Transactional
    public ProjectResponse createProject(
            UUID userId,
            CreateProjectRequest request) {

        User owner = findUser(userId);

        Project project = Project.builder()
                .owner(owner)
                .title(request.title().trim())
                .summary(request.summary().trim())
                .neededRoles(request.neededRoles().trim())
                .requiredSkills(clean(request.requiredSkills()))
                .status(ProjectStatus.RECRUITING)
                .memberCount(1)
                .build();

        project = projectRepository.save(project);

        ProjectMember ownerMember = ProjectMember.builder()
                .id(new ProjectMemberId(project.getId(), userId))
                .roleTitle("OWNER")
                .status(ApplicationStatus.ACCEPTED)
                .build();

        memberRepository.save(ownerMember);

        return toResponse(project, userId);
    }

    // Search and discover projects

    @Transactional(readOnly = true)
    public PageResponse<ProjectResponse> listProjects(
            UUID userId,
            ProjectStatus status,
            String q,
            int page,
            int size) {

        var pageable = PageRequest.of(
                Math.max(page, 0),
                Math.max(1, Math.min(size, 50)),
                Sort.by(Sort.Direction.DESC, "createdAt")
        );

        var result = projectRepository.search(
                status,
                clean(q),
                pageable
        );

        return PageResponse.from(
                result.map(project -> toResponse(project, userId))
        );
    }

    // Get project details

    @Transactional(readOnly = true)
    public ProjectResponse getProject(UUID id, UUID userId) {

        Project project = findProject(id);

        return toResponse(project, userId);
    }

    // Get projects created by the current user

    @Transactional(readOnly = true)
    public PageResponse<ProjectResponse> myProjects(
            UUID userId,
            int page,
            int size) {

        var pageable = PageRequest.of(
                Math.max(page, 0),
                Math.max(1, Math.min(size, 50)),
                Sort.by(Sort.Direction.DESC, "createdAt")
        );

        var result = projectRepository.findByOwnerId(
                userId, pageable
        );

        return PageResponse.from(
                result.map(project -> toResponse(project, userId))
        );
    }

    // Update project

    @Transactional
    public ProjectResponse updateProject(
            UUID id,
            UUID userId,
            UpdateProjectRequest request) {

        Project project = findProjectForUpdate(id);

        requireOwner(project, userId);

        project.setTitle(request.title().trim());
        project.setSummary(request.summary().trim());
        project.setNeededRoles(request.neededRoles().trim());
        project.setRequiredSkills(clean(request.requiredSkills()));
        project.setStatus(request.status());

        projectRepository.save(project);

        return toResponse(project, userId);
    }

    // Apply to a project

    @Transactional
    public void applyToProject(
            UUID projectId,
            UUID userId,
            ApplyProjectRequest request) {

        Project project = findProjectForUpdate(projectId);

        if (project.getOwner().getId().equals(userId)) {
            throw new BadRequestException(
                    "You cannot apply to your own project."
            );
        }

        if (project.getStatus() != ProjectStatus.RECRUITING) {
            throw new BadRequestException(
                    "This project is not accepting applications."
            );
        }

        if (memberRepository.existsByIdProjectIdAndIdUserId(
                projectId, userId)) {

            throw new BadRequestException(
                    "You have already applied to this project."
            );
        }

        ProjectMember application = ProjectMember.builder()
                .id(new ProjectMemberId(projectId, userId))
                .roleTitle(request.roleTitle().trim())
                .applicationNote(clean(request.applicationNote()))
                .status(ApplicationStatus.PENDING)
                .build();

        memberRepository.save(application);
    }

    // Review an application

    @Transactional
    public void reviewApplication(
            UUID projectId,
            UUID applicantId,
            UUID reviewerId,
            ReviewApplicationRequest request) {

        Project project = findProjectForUpdate(projectId);

        requireOwner(project, reviewerId);

        if (project.getOwner().getId().equals(applicantId)) {
            throw new BadRequestException(
                    "The project owner cannot be reviewed."
            );
        }

        if (request.status() != ApplicationStatus.ACCEPTED
                && request.status() != ApplicationStatus.REJECTED) {

            throw new BadRequestException(
                    "Status must be ACCEPTED or REJECTED."
            );
        }

        ProjectMember application = memberRepository.findById(
                new ProjectMemberId(projectId, applicantId)
        ).orElseThrow(() ->
                new ResourceNotFoundException(
                        "Application not found"
                )
        );

        if (application.getStatus() != ApplicationStatus.PENDING) {
            throw new BadRequestException(
                    "This application has already been reviewed."
            );
        }

        application.setStatus(request.status());

        memberRepository.save(application);

        if (request.status() == ApplicationStatus.ACCEPTED) {
            project.setMemberCount(project.getMemberCount() + 1);
            projectRepository.save(project);
        }
    }

    // View project applications (owner only)

    @Transactional(readOnly = true)
    public PageResponse<ProjectMemberResponse> getApplications(
            UUID projectId,
            UUID userId,
            ApplicationStatus status,
            int page,
            int size) {

        Project project = findProject(projectId);

        requireOwner(project, userId);

        var pageable = PageRequest.of(
                Math.max(page, 0),
                Math.max(1, Math.min(size, 50)),
                Sort.by(Sort.Direction.DESC, "joinedAt")
        );

        var result = status == null
                ? memberRepository.findByIdProjectId(
                        projectId, pageable)
                : memberRepository.findByIdProjectIdAndStatus(
                        projectId, status, pageable);

        return PageResponse.from(
                result.map(this::toMemberResponse)
        );
    }

    // Helpers

    private Project findProject(UUID id) {
        return projectRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Project not found"
                        )
                );
    }

    private Project findProjectForUpdate(UUID id) {
        return projectRepository.findByIdForUpdate(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Project not found"
                        )
                );
    }

    private User findUser(UUID id) {
        return userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        )
                );
    }

    private void requireOwner(Project project, UUID userId) {

        if (!project.getOwner().getId().equals(userId)) {
            throw new ForbiddenException(
                    "Only the project owner can perform this action."
            );
        }
    }

    private String clean(String value) {
        return value == null || value.isBlank()
                ? null
                : value.trim();
    }

    private ProjectResponse toResponse(
            Project project,
            UUID userId) {

        ApplicationStatus myStatus = memberRepository.findById(
                new ProjectMemberId(project.getId(), userId)
        ).map(ProjectMember::getStatus).orElse(null);

        return new ProjectResponse(
                project.getId(),
                project.getTitle(),
                project.getSummary(),
                project.getNeededRoles(),
                project.getRequiredSkills(),
                project.getStatus(),
                project.getMemberCount(),
                project.getOwner().getId(),
                project.getOwner().getFullName(),
                project.getOwner().getId().equals(userId),
                myStatus,
                project.getCreatedAt()
        );
    }

    private ProjectMemberResponse toMemberResponse(
            ProjectMember member) {

        User user = findUser(member.getId().getUserId());

        return new ProjectMemberResponse(
                member.getId().getProjectId(),
                user.getId(),
                user.getFullName(),
                member.getRoleTitle(),
                member.getApplicationNote(),
                member.getStatus(),
                member.getJoinedAt()
        );
    }
}