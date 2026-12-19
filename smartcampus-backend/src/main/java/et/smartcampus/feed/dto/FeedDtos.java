package et.smartcampus.feed.dto;

import et.smartcampus.feed.model.PostCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public final class FeedDtos {
    private FeedDtos() {}

    public record CreatePostRequest(
            @NotNull PostCategory category,
            @Size(max = 255) String title,
            @NotBlank @Size(max = 5000) String content,
            @Size(max = 500) String mediaUrl,
            UUID communityId
    ) {}

    public record CreateCommentRequest(
            @NotBlank @Size(max = 2000) String content,
            UUID parentCommentId
    ) {}

    public record PostResponse(
            UUID id,
            UUID authorId,
            String authorName,
            String authorUniversity,
            String authorDepartment,
            Integer authorAcademicYear,
            UUID communityId,
            String communityName,
            PostCategory category,
            String title,
            String content,
            String mediaUrl,
            int reactionCount,
            int commentCount,
            boolean likedByMe,
            boolean savedByMe,
            Instant createdAt
    ) {}

    public record CommentResponse(
            UUID id,
            UUID postId,
            UUID authorId,
            String authorName,
            UUID parentCommentId,
            String content,
            Instant createdAt
    ) {}
}
