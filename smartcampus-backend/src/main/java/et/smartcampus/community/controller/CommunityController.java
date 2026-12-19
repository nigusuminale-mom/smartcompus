package et.smartcampus.community.controller;

import et.smartcampus.common.dto.ApiResponse;
import et.smartcampus.common.dto.PageResponse;
import et.smartcampus.community.dto.CommunityDtos.*;
import et.smartcampus.community.model.CommunityType;
import et.smartcampus.community.service.CommunityService;
import et.smartcampus.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/communities")
@RequiredArgsConstructor
public class CommunityController {

    private final CommunityService communityService;

    @GetMapping
    public ApiResponse<PageResponse<CommunityResponse>> list(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) CommunityType type,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return ApiResponse.ok(communityService.listCommunities(principal.getId(), type, q, page, Math.min(size, 50)));
    }

    @GetMapping("/{slug}")
    public ApiResponse<CommunityResponse> getBySlug(
            @PathVariable String slug,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(communityService.getBySlug(slug, principal.getId()));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<CommunityResponse> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateCommunityRequest request) {
        return ApiResponse.ok("Community created", communityService.createCommunity(principal.getId(), request));
    }

    @PostMapping("/{id}/join")
    public ApiResponse<Void> join(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        communityService.join(id, principal.getId());
        return ApiResponse.message("Joined community");
    }

    @PostMapping("/{id}/leave")
    public ApiResponse<Void> leave(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        communityService.leave(id, principal.getId());
        return ApiResponse.message("Left community");
    }
}
