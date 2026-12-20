package et.smartcampus.project.controller;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import et.smartcampus.common.dto.ApiResponse;
import et.smartcampus.common.dto.PageResponse;

import et.smartcampus.project.dto.ProjectDtos.*;
import et.smartcampus.project.model.ApplicationStatus;
import et.smartcampus.project.model.ProjectStatus;
import et.smartcampus.project.service.ProjectService;

import et.smartcampus.security.UserPrincipal;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    // List and search projects
    @GetMapping
    public ApiResponse<PageResponse<ProjectResponse>> list(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) ProjectStatus status,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {

        return ApiResponse.ok(
                projectService.listProjects(
                        principal.getId(), status, q, page, size
                )
        );
    }

    // Get my projects
    @GetMapping("/my")
    public ApiResponse<PageResponse<ProjectResponse>> myProjects(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {

        return ApiResponse.ok(
                projectService.myProjects(
                        principal.getId(), page, size
                )
        );
    }

    // Get project details
    @GetMapping("/{id}")
    public ApiResponse<ProjectResponse> getProject(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {

        return ApiResponse.ok(
                projectService.getProject(id, principal.getId())
        );
    }

    // Create a project
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ProjectResponse> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateProjectRequest request) {

        return ApiResponse.ok(
                "Project created successfully",
                projectService.createProject(
                        principal.getId(), request
                )
        );
    }

    // Update a project
    @PutMapping("/{id}")
    public ApiResponse<ProjectResponse> update(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateProjectRequest request) {

        return ApiResponse.ok(
                "Project updated successfully",
                projectService.updateProject(
                        id, principal.getId(), request
                )
        );
    }

    // Apply to a project
    @PostMapping("/{id}/applications")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<Void> apply(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ApplyProjectRequest request) {

        projectService.applyToProject(
                id, principal.getId(), request
        );

        return ApiResponse.message(
                "Application submitted successfully"
        );
    }

    // View applications (project owner only)
    @GetMapping("/{id}/applications")
    public ApiResponse<PageResponse<ProjectMemberResponse>> applications(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) ApplicationStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {

        return ApiResponse.ok(
                projectService.getApplications(
                        id, principal.getId(), status, page, size
                )
        );
    }

    // Accept or reject an application
    @PatchMapping("/{id}/applications/{userId}")
    public ApiResponse<Void> review(
            @PathVariable UUID id,
            @PathVariable UUID userId,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ReviewApplicationRequest request) {

        projectService.reviewApplication(
                id, userId, principal.getId(), request
        );

        return ApiResponse.message(
                "Application reviewed successfully"
        );
    }
}
