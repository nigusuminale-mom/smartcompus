package et.smartcampus.profile.controller;

import et.smartcampus.common.dto.ApiResponse;
import et.smartcampus.common.dto.PageResponse;
import et.smartcampus.profile.dto.ProfileDtos.*;
import et.smartcampus.profile.service.DiscoveryService;
import et.smartcampus.profile.service.ProfileService;
import et.smartcampus.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/profiles")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;
    private final DiscoveryService discoveryService;

    @GetMapping("/me")
    public ApiResponse<ProfileResponse> getMyProfile(@AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(profileService.getProfile(principal.getId(), principal.getId()));
    }

    @PutMapping("/me")
    public ApiResponse<ProfileResponse> updateMyProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateProfileRequest request) {
        return ApiResponse.ok("Profile updated", profileService.updateMyProfile(principal.getId(), request));
    }

    @GetMapping("/{userId}")
    public ApiResponse<ProfileResponse> getProfile(
            @PathVariable UUID userId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(profileService.getProfile(userId, principal.getId()));
    }

    @GetMapping("/discover")
    public ApiResponse<List<ProfileResponse>> discover(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "12") int limit) {
        return ApiResponse.ok(discoveryService.recommendForStudent(principal.getId(), Math.min(limit, 50)));
    }

    @GetMapping("/search")
    public ApiResponse<PageResponse<ProfileResponse>> search(
            @RequestParam(required = false) UUID universityId,
            @RequestParam(required = false) UUID departmentId,
            @RequestParam(required = false) Integer minYear,
            @RequestParam(defaultValue = "false") boolean mentoringOnly,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return ApiResponse.ok(discoveryService.search(universityId, departmentId, minYear, mentoringOnly, q, page, Math.min(size, 50)));
    }
}
