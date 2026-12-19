package et.smartcampus.qa.repository;

import et.smartcampus.qa.model.QuestionFollow;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface QuestionFollowRepository extends JpaRepository<QuestionFollow, QuestionFollow.QuestionFollowId> {
    boolean existsByQuestionIdAndUserId(UUID questionId, UUID userId);
    void deleteByQuestionIdAndUserId(UUID questionId, UUID userId);
    List<QuestionFollow> findByQuestionId(UUID questionId);
}
