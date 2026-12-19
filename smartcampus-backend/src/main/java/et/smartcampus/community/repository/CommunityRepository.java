package et.smartcampus.community.repository;

import et.smartcampus.community.model.Community;
import et.smartcampus.community.model.CommunityType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface CommunityRepository extends JpaRepository<Community, UUID> {
    Optional<Community> findBySlug(String slug);
    boolean existsByNameIgnoreCase(String name);

    @Query("""
        SELECT c FROM Community c
        WHERE (:type IS NULL OR c.type = :type)
          AND (:q IS NULL OR LOWER(c.name) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(c.description) LIKE LOWER(CONCAT('%', :q, '%')))
        ORDER BY c.memberCount DESC, c.createdAt DESC
    """)
    Page<Community> search(@Param("type") CommunityType type, @Param("q") String q, Pageable pageable);
}
