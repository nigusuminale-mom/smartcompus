package et.smartcampus.qa.repository;

import et.smartcampus.qa.model.Answer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface AnswerRepository extends JpaRepository<Answer, UUID> {
    List<Answer> findByQuestionIdOrderByAcceptedDescUpvoteCountDescCreatedAtAsc(UUID questionId);
}
