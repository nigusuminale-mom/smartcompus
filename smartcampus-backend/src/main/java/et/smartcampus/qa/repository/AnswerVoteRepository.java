package et.smartcampus.qa.repository;

import et.smartcampus.qa.model.AnswerVote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface AnswerVoteRepository extends JpaRepository<AnswerVote, AnswerVote.AnswerVoteId> {
    boolean existsByAnswerIdAndUserId(UUID answerId, UUID userId);
    void deleteByAnswerIdAndUserId(UUID answerId, UUID userId);
}
