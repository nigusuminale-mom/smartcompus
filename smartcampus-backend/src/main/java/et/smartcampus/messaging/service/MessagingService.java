package et.smartcampus.messaging.service;

import et.smartcampus.common.dto.PageResponse;
import et.smartcampus.common.exception.BadRequestException;
import et.smartcampus.common.exception.ForbiddenException;
import et.smartcampus.common.exception.ResourceNotFoundException;
import et.smartcampus.messaging.dto.MessagingDtos.*;
import et.smartcampus.messaging.model.Conversation;
import et.smartcampus.messaging.model.ConversationMember;
import et.smartcampus.messaging.model.Message;
import et.smartcampus.messaging.repository.*;
import et.smartcampus.user.model.User;
import et.smartcampus.user.model.UserBlock;
import et.smartcampus.user.repository.UserBlockRepository;
import et.smartcampus.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class MessagingService {

    private final ConversationRepository conversationRepository;
    private final ConversationMemberRepository memberRepository;
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final UserBlockRepository blockRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public ConversationResponse getOrCreateDirect(UUID currentUserId, UUID targetUserId) {
        if (currentUserId.equals(targetUserId)) {
            throw new BadRequestException("Cannot start a conversation with yourself.");
        }
        if (blockRepository.existsByBlockerIdAndBlockedId(targetUserId, currentUserId)
                || blockRepository.existsByBlockerIdAndBlockedId(currentUserId, targetUserId)) {
            throw new ForbiddenException("Messaging is blocked between these users.");
        }
        if (!userRepository.existsById(targetUserId)) {
            throw new ResourceNotFoundException("Target user not found");
        }

        Conversation conv = conversationRepository.findDirectConversationBetween(currentUserId, targetUserId)
                .orElseGet(() -> {
                    Conversation created = conversationRepository.save(Conversation.builder().group(false).build());
                    memberRepository.save(new ConversationMember(created.getId(), currentUserId, null));
                    memberRepository.save(new ConversationMember(created.getId(), targetUserId, null));
                    return created;
                });

        return toConversationResponse(conv, currentUserId);
    }

    @Transactional(readOnly = true)
    public List<ConversationResponse> listConversations(UUID userId) {
        return conversationRepository.findByMemberUserId(userId).stream()
                .map(c -> toConversationResponse(c, userId))
                .toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<MessageResponse> getMessages(UUID conversationId, UUID userId, int page, int size) {
        if (!memberRepository.existsByConversationIdAndUserId(conversationId, userId)) {
            throw new ForbiddenException("You are not a member of this conversation.");
        }
        return PageResponse.from(messageRepository.findByConversationIdOrderByCreatedAtAsc(conversationId, PageRequest.of(page, size))
                .map(this::toMessageResponse));
    }

    @Transactional
    public MessageResponse sendMessage(UUID conversationId, UUID senderId, SendMessageRequest req) {
        if (!memberRepository.existsByConversationIdAndUserId(conversationId, senderId)) {
            throw new ForbiddenException("You are not a member of this conversation.");
        }
        Conversation conv = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found"));
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<ConversationMember> members = memberRepository.findByConversationId(conversationId);
        for (ConversationMember m : members) {
            if (!m.getUserId().equals(senderId) &&
                    (blockRepository.existsByBlockerIdAndBlockedId(m.getUserId(), senderId)
                            || blockRepository.existsByBlockerIdAndBlockedId(senderId, m.getUserId()))) {
                throw new ForbiddenException("Cannot send message due to user block.");
            }
        }

        Message msg = Message.builder()
                .conversation(conv)
                .sender(sender)
                .content(req.content().trim())
                .attachmentUrl(req.attachmentUrl())
                .build();
        msg = messageRepository.save(msg);

        conv.setUpdatedAt(Instant.now());
        conversationRepository.save(conv);

        MessageResponse response = toMessageResponse(msg);
        for (ConversationMember m : members) {
            messagingTemplate.convertAndSendToUser(
                    m.getUserId().toString(),
                    "/queue/messages",
                    response
            );
        }
        return response;
    }

    @Transactional
    public void markRead(UUID conversationId, UUID userId) {
        if (!memberRepository.existsByConversationIdAndUserId(conversationId, userId)) {
            throw new ForbiddenException("You are not a member of this conversation.");
        }
        messageRepository.markAsRead(conversationId, userId);
    }

    @Transactional
    public void blockUser(UUID blockerId, UUID targetUserId) {
        if (!blockRepository.existsByBlockerIdAndBlockedId(blockerId, targetUserId)) {
            blockRepository.save(new UserBlock(blockerId, targetUserId, null));
        }
    }

    private ConversationResponse toConversationResponse(Conversation c, UUID viewerId) {
        List<ConversationMember> members = memberRepository.findByConversationId(c.getId());
        UUID otherId = members.stream()
                .map(ConversationMember::getUserId)
                .filter(id -> !id.equals(viewerId))
                .findFirst()
                .orElse(null);

        String otherName = otherId != null
                ? userRepository.findById(otherId).map(User::getFullName).orElse("Student")
                : c.getTitle();

        Message last = messageRepository.findTopByConversationIdOrderByCreatedAtDesc(c.getId());
        long unread = messageRepository.countByConversationIdAndSenderIdNotAndReadFalse(c.getId(), viewerId);

        return new ConversationResponse(
                c.getId(),
                c.isGroup(),
                c.isGroup() ? c.getTitle() : otherName,
                otherId,
                otherName,
                last != null ? last.getContent() : null,
                last != null ? last.getCreatedAt() : c.getUpdatedAt(),
                unread
        );
    }

    private MessageResponse toMessageResponse(Message m) {
        return new MessageResponse(
                m.getId(),
                m.getConversation().getId(),
                m.getSender().getId(),
                m.getSender().getFullName(),
                m.getContent(),
                m.getAttachmentUrl(),
                m.isRead(),
                m.getCreatedAt()
        );
    }
}
