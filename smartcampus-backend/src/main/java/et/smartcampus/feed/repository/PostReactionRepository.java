package et.smartcampus.feed.repository;

import et.smartcampus.feed.model.PostReaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface PostReactionRepository extends JpaRepository<PostReaction, PostReaction.PostReactionId> {
    boolean existsByPostIdAndUserId(UUID postId, UUID userId);
    void deleteByPostIdAndUserId(UUID postId, UUID userId);
}
