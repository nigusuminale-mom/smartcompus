package et.smartcampus.notification.service;

import et.smartcampus.common.dto.PageResponse;
import et.smartcampus.common.exception.ForbiddenException;
import et.smartcampus.common.exception.ResourceNotFoundException;
import et.smartcampus.notification.model.Notification;
import et.smartcampus.notification.model.NotificationType;
import et.smartcampus.notification.repository.NotificationRepository;
import et.smartcampus.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public record NotificationResponse(
            UUID id,
            NotificationType type,
            String title,
            String body,
            String linkUrl,
            boolean read,
            Instant createdAt
    ) {}

    @Transactional
    public void notify(UUID targetUserId, NotificationType type, String title, String body, String linkUrl) {
        userRepository.findById(targetUserId).ifPresent(user ->
                notificationRepository.save(Notification.builder()
                        .user(user)
                        .type(type)
                        .title(title)
                        .body(body)
                        .linkUrl(linkUrl)
                        .build())
        );
    }

    @Transactional(readOnly = true)
    public PageResponse<NotificationResponse> list(UUID userId, int page, int size) {
        return PageResponse.from(notificationRepository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(page, size))
                .map(n -> new NotificationResponse(
                        n.getId(), n.getType(), n.getTitle(), n.getBody(), n.getLinkUrl(), n.isRead(), n.getCreatedAt())));
    }

    @Transactional(readOnly = true)
    public long unreadCount(UUID userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    @Transactional
    public void markRead(UUID notificationId, UUID userId) {
        Notification n = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        if (!n.getUser().getId().equals(userId)) {
            throw new ForbiddenException("Cannot modify another user's notification.");
        }
        n.setRead(true);
        notificationRepository.save(n);
    }

    @Transactional
    public void markAllRead(UUID userId) {
        notificationRepository.markAllRead(userId);
    }
}
