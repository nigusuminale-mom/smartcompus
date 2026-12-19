package et.smartcampus.admin.controller;

import et.smartcampus.academic.model.University;
import et.smartcampus.admin.dto.AdminDtos.*;
import et.smartcampus.admin.model.ReportStatus;
import et.smartcampus.admin.service.AdminService;
import et.smartcampus.common.dto.ApiResponse;
import et.smartcampus.common.dto.PageResponse;
import et.smartcampus.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/stats")
    public ApiResponse<PlatformStatsResponse> stats() {
        return ApiResponse.ok(adminService.getStats());
    }

    @GetMapping("/reports")
    public ApiResponse<PageResponse<ReportResponse>> reports(
            @RequestParam(required = false) ReportStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(adminService.listReports(status, page, Math.min(size, 50)));
    }

    @PatchMapping("/reports/{id}")
    public ApiResponse<ReportResponse> resolveReport(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ResolveReportRequest request) {
        return ApiResponse.ok("Report updated", adminService.resolveReport(id, principal.getId(), request));
    }

    @GetMapping("/users")
    public ApiResponse<PageResponse<AdminUserResponse>> users(
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(adminService.listUsers(q, page, Math.min(size, 50)));
    }

    @PatchMapping("/users/{id}/suspend")
    public ApiResponse<AdminUserResponse> suspend(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody SuspendUserRequest request) {
        return ApiResponse.ok("User status updated", adminService.suspendUser(id, principal.getId(), request));
    }

    @PatchMapping("/users/{id}/verify")
    public ApiResponse<AdminUserResponse> verify(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody VerifyUserRequest request) {
        return ApiResponse.ok("Verification updated", adminService.verifyUser(id, principal.getId(), request.status()));
    }

    @PatchMapping("/users/{id}/roles")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<AdminUserResponse> updateRoles(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateRolesRequest request) {
        return ApiResponse.ok("Roles updated", adminService.updateRoles(id, principal.getId(), request));
    }

    @PostMapping("/universities")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<University> createUniversity(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateUniversityRequest request) {
        return ApiResponse.ok("University added", adminService.createUniversity(principal.getId(), request));
    }

    @GetMapping("/audit-logs")
    public ApiResponse<PageResponse<AuditLogResponse>> auditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(adminService.getAuditLogs(page, Math.min(size, 50)));
    }
}
