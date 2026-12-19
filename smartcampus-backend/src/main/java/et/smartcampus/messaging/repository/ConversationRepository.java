package et.smartcampus.messaging.repository;

import et.smartcampus.messaging.model.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ConversationRepository extends JpaRepository<Conversation, UUID> {

    @Query("""
        SELECT c FROM Conversation c
        JOIN ConversationMember m ON m.conversationId = c.id
        WHERE m.userId = :userId
        ORDER BY c.updatedAt DESC
    """)
    List<Conversation> findByMemberUserId(@Param("userId") UUID userId);

    @Query("""
        SELECT c FROM Conversation c
        WHERE c.group = false
          AND EXISTS (SELECT 1 FROM ConversationMember m1 WHERE m1.conversationId = c.id AND m1.userId = :u1)
          AND EXISTS (SELECT 1 FROM ConversationMember m2 WHERE m2.conversationId = c.id AND m2.userId = :u2)
    """)
    Optional<Conversation> findDirectConversationBetween(@Param("u1") UUID u1, @Param("u2") UUID u2);
}
