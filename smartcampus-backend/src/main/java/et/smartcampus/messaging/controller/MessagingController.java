package et.smartcampus.messaging.controller;

import et.smartcampus.common.dto.ApiResponse;
import et.smartcampus.common.dto.PageResponse;
import et.smartcampus.messaging.dto.MessagingDtos.*;
import et.smartcampus.messaging.service.MessagingService;
import et.smartcampus.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class MessagingController {

    private final MessagingService messagingService;

    @GetMapping("/conversations")
    public ApiResponse<List<ConversationResponse>> listConversations(@AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(messagingService.listConversations(principal.getId()));
    }

    @PostMapping("/conversations/direct/{targetUserId}")
    public ApiResponse<ConversationResponse> startDirect(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID targetUserId) {
        return ApiResponse.ok(messagingService.getOrCreateDirect(principal.getId(), targetUserId));
    }

    @GetMapping("/conversations/{conversationId}/messages")
    public ApiResponse<PageResponse<MessageResponse>> getMessages(
            @PathVariable UUID conversationId,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ApiResponse.ok(messagingService.getMessages(conversationId, principal.getId(), page, Math.min(size, 100)));
    }

    @PostMapping("/conversations/{conversationId}/messages")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<MessageResponse> sendMessage(
            @PathVariable UUID conversationId,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody SendMessageRequest request) {
        return ApiResponse.ok(messagingService.sendMessage(conversationId, principal.getId(), request));
    }

    @PostMapping("/conversations/{conversationId}/read")
    public ApiResponse<Void> markRead(
            @PathVariable UUID conversationId,
            @AuthenticationPrincipal UserPrincipal principal) {
        messagingService.markRead(conversationId, principal.getId());
        return ApiResponse.message("Messages marked as read");
    }

    @PostMapping("/users/{userId}/block")
    public ApiResponse<Void> blockUser(
            @PathVariable UUID userId,
            @AuthenticationPrincipal UserPrincipal principal) {
        messagingService.blockUser(principal.getId(), userId);
        return ApiResponse.message("User blocked");
    }
}
