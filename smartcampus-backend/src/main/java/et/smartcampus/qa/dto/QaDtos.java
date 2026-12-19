package et.smartcampus.qa.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class QaDtos {
    private QaDtos() {}

    public record CreateQuestionRequest(
            @NotBlank @Size(min = 5, max = 255) String title,
            @NotBlank @Size(max = 10000) String body,
            @Size(max = 50) String courseCode,
            @Size(max = 500) String tags
    ) {}

    public record CreateAnswerRequest(@NotBlank @Size(max = 10000) String body) {}

    public record QuestionResponse(
            UUID id,
            UUID authorId,
            String authorName,
            String title,
            String body,
            String courseCode,
            List<String> tags,
            int upvoteCount,
            int answerCount,
            UUID acceptedAnswerId,
            boolean solved,
            boolean followedByMe,
            Instant createdAt
    ) {}

    public record AnswerResponse(
            UUID id,
            UUID questionId,
            UUID authorId,
            String authorName,
            String body,
            int upvoteCount,
            boolean accepted,
            boolean upvotedByMe,
            Instant createdAt
    ) {}

    public record ContributorResponse(
            UUID userId,
            String fullName,
            String universityShortCode,
            int reputationPoints
    ) {}
}
