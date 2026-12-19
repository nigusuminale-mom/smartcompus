package et.smartcampus.messaging.repository;

import et.smartcampus.messaging.model.ConversationMember;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ConversationMemberRepository extends JpaRepository<ConversationMember, ConversationMember.ConversationMemberId> {
    boolean existsByConversationIdAndUserId(UUID conversationId, UUID userId);
    List<ConversationMember> findByConversationId(UUID conversationId);
}
