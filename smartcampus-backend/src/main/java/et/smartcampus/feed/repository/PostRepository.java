package et.smartcampus.feed.repository;

import et.smartcampus.feed.model.Post;
import et.smartcampus.feed.model.PostCategory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

public interface PostRepository extends JpaRepository<Post, UUID> {

    @Query("""
        SELECT p FROM Post p
        JOIN FETCH p.author a
        LEFT JOIN FETCH p.community c
        WHERE (:category IS NULL OR p.category = :category)
          AND (:communityId IS NULL OR c.id = :communityId)
          AND (:q IS NULL OR LOWER(p.content) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(COALESCE(p.title, '')) LIKE LOWER(CONCAT('%', :q, '%')))
        ORDER BY p.createdAt DESC
    """)
    Page<Post> findFeed(
            @Param("category") PostCategory category,
            @Param("communityId") UUID communityId,
            @Param("q") String q,
            Pageable pageable);

    @Query("""
        SELECT p FROM Post p
        JOIN SavedPost sp ON sp.postId = p.id
        WHERE sp.userId = :userId
        ORDER BY sp.savedAt DESC
    """)
    Page<Post> findSavedByUser(@Param("userId") UUID userId, Pageable pageable);
}
