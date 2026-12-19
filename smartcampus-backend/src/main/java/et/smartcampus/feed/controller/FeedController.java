package et.smartcampus.feed.controller;

import et.smartcampus.common.dto.ApiResponse;
import et.smartcampus.common.dto.PageResponse;
import et.smartcampus.feed.dto.FeedDtos.*;
import et.smartcampus.feed.model.PostCategory;
import et.smartcampus.feed.service.FeedService;
import et.smartcampus.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/posts")
@RequiredArgsConstructor
public class FeedController {

    private final FeedService feedService;

    @GetMapping
    public ApiResponse<PageResponse<PostResponse>> getFeed(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) PostCategory category,
            @RequestParam(required = false) UUID communityId,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        return ApiResponse.ok(feedService.getFeed(principal.getId(), category, communityId, q, page, Math.min(size, 50)));
    }

    @GetMapping("/bookmarks")
    public ApiResponse<PageResponse<PostResponse>> getBookmarks(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        return ApiResponse.ok(feedService.getSavedPosts(principal.getId(), page, Math.min(size, 50)));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<PostResponse> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreatePostRequest request) {
        return ApiResponse.ok("Post published", feedService.createPost(principal.getId(), request));
    }

    @DeleteMapping("/{postId}")
    public ApiResponse<Void> delete(
            @PathVariable UUID postId,
            @AuthenticationPrincipal UserPrincipal principal) {
        boolean isAdminOrMod = principal.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_MODERATOR"));
        feedService.deletePost(postId, principal.getId(), isAdminOrMod);
        return ApiResponse.message("Post deleted");
    }

    @PostMapping("/{postId}/react")
    public ApiResponse<PostResponse> react(
            @PathVariable UUID postId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(feedService.toggleReaction(postId, principal.getId()));
    }

    @PostMapping("/{postId}/bookmark")
    public ApiResponse<Map<String, Boolean>> bookmark(
            @PathVariable UUID postId,
            @AuthenticationPrincipal UserPrincipal principal) {
        boolean saved = feedService.toggleBookmark(postId, principal.getId());
        return ApiResponse.ok(Map.of("saved", saved));
    }

    @GetMapping("/{postId}/comments")
    public ApiResponse<List<CommentResponse>> getComments(@PathVariable UUID postId) {
        return ApiResponse.ok(feedService.getComments(postId));
    }

    @PostMapping("/{postId}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<CommentResponse> addComment(
            @PathVariable UUID postId,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateCommentRequest request) {
        return ApiResponse.ok(feedService.addComment(postId, principal.getId(), request));
    }
}
