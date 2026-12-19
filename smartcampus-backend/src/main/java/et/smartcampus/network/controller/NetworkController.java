package et.smartcampus.network.controller;

import et.smartcampus.common.dto.ApiResponse;
import et.smartcampus.network.dto.NetworkDtos.ConnectionResponse;
import et.smartcampus.network.service.NetworkService;
import et.smartcampus.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class NetworkController {

    private final NetworkService networkService;

    @PostMapping("/connections/request/{targetUserId}")
    public ApiResponse<ConnectionResponse> requestConnection(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID targetUserId) {
        return ApiResponse.ok("Connection request sent", networkService.sendRequest(principal.getId(), targetUserId));
    }

    @PostMapping("/connections/{connectionId}/accept")
    public ApiResponse<ConnectionResponse> acceptConnection(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID connectionId) {
        return ApiResponse.ok("Connection accepted", networkService.acceptRequest(principal.getId(), connectionId));
    }

    @PostMapping("/connections/{connectionId}/reject")
    public ApiResponse<Void> rejectConnection(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID connectionId) {
        networkService.rejectRequest(principal.getId(), connectionId);
        return ApiResponse.message("Connection request rejected");
    }

    @GetMapping("/connections")
    public ApiResponse<List<ConnectionResponse>> getConnections(@AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(networkService.getConnections(principal.getId()));
    }

    @GetMapping("/connections/pending")
    public ApiResponse<List<ConnectionResponse>> getPending(@AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(networkService.getIncomingPending(principal.getId()));
    }

    @PostMapping("/follows/{targetUserId}")
    public ApiResponse<Void> follow(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID targetUserId) {
        networkService.follow(principal.getId(), targetUserId);
        return ApiResponse.message("Followed user");
    }

    @DeleteMapping("/follows/{targetUserId}")
    public ApiResponse<Void> unfollow(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID targetUserId) {
        networkService.unfollow(principal.getId(), targetUserId);
        return ApiResponse.message("Unfollowed user");
    }
}
