package et.smartcampus.admin.controller;

import et.smartcampus.admin.dto.AdminDtos.CreateReportRequest;
import et.smartcampus.admin.dto.AdminDtos.ReportResponse;
import et.smartcampus.admin.service.AdminService;
import et.smartcampus.common.dto.ApiResponse;
import et.smartcampus.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/reports")
@RequiredArgsConstructor
public class ReportController {

    private final AdminService adminService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ReportResponse> submitReport(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateReportRequest request) {
        return ApiResponse.ok("Report submitted", adminService.createReport(principal.getId(), request));
    }
}
