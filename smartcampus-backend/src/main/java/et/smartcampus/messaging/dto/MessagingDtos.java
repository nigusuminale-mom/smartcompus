package et.smartcampus.messaging.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public final class MessagingDtos {
    private MessagingDtos() {}

    public record SendMessageRequest(
            @NotBlank @Size(max = 4000) String content,
            @Size(max = 500) String attachmentUrl
    ) {}

    public record ConversationResponse(
            UUID id,
            boolean group,
            String title,
            UUID otherUserId,
            String otherUserName,
            String lastMessage,
            Instant lastMessageAt,
            long unreadCount
    ) {}

    public record MessageResponse(
            UUID id,
            UUID conversationId,
            UUID senderId,
            String senderName,
            String content,
            String attachmentUrl,
            boolean read,
            Instant createdAt
    ) {}
}
