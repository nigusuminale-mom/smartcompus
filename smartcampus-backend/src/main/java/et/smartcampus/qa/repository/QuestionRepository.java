package et.smartcampus.qa.repository;

import et.smartcampus.qa.model.Question;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

public interface QuestionRepository extends JpaRepository<Question, UUID> {
    @Query("""
        SELECT q FROM Question q
        JOIN FETCH q.author
        WHERE (:solved IS NULL OR q.solved = :solved)
          AND (:tag IS NULL OR LOWER(COALESCE(q.tags, '')) LIKE LOWER(CONCAT('%', :tag, '%'))
               OR LOWER(COALESCE(q.courseCode, '')) LIKE LOWER(CONCAT('%', :tag, '%')))
          AND (:search IS NULL OR LOWER(q.title) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(q.body) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY q.createdAt DESC
    """)
    Page<Question> search(
            @Param("solved") Boolean solved,
            @Param("tag") String tag,
            @Param("search") String search,
            Pageable pageable);
}
