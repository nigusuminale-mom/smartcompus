package et.smartcampus.qa.service;

import et.smartcampus.common.dto.PageResponse;
import et.smartcampus.common.exception.BadRequestException;
import et.smartcampus.common.exception.ForbiddenException;
import et.smartcampus.common.exception.ResourceNotFoundException;
import et.smartcampus.notification.model.NotificationType;
import et.smartcampus.notification.service.NotificationService;
import et.smartcampus.profile.repository.StudentProfileRepository;
import et.smartcampus.qa.dto.QaDtos.*;
import et.smartcampus.qa.model.*;
import et.smartcampus.qa.repository.*;
import et.smartcampus.user.model.User;
import et.smartcampus.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class QaService {

    private final QuestionRepository questionRepository;
    private final AnswerRepository answerRepository;
    private final AnswerVoteRepository answerVoteRepository;
    private final QuestionFollowRepository followRepository;
    private final UserRepository userRepository;
    private final StudentProfileRepository profileRepository;
    private final NotificationService notificationService;

    @Transactional(readOnly = true)
    public PageResponse<QuestionResponse> listQuestions(UUID viewerId, Boolean solved, String tag, String q, int page, int size) {
        var result = questionRepository.search(
                solved,
                (tag == null || tag.isBlank()) ? null : tag.trim(),
                (q == null || q.isBlank()) ? null : q.trim(),
                PageRequest.of(page, size));
        return PageResponse.from(result.map(question -> toQuestionResponse(question, viewerId)));
    }

    @Transactional(readOnly = true)
    public QuestionResponse getQuestion(UUID questionId, UUID viewerId) {
        Question q = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found"));
        return toQuestionResponse(q, viewerId);
    }

    @Transactional
    public QuestionResponse askQuestion(UUID authorId, CreateQuestionRequest req) {
        User author = userRepository.findById(authorId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Question q = Question.builder()
                .author(author)
                .title(req.title().trim())
                .body(req.body().trim())
                .courseCode(req.courseCode())
                .tags(req.tags())
                .build();
        q = questionRepository.save(q);
        return toQuestionResponse(q, authorId);
    }

    @Transactional(readOnly = true)
    public List<AnswerResponse> getAnswers(UUID questionId, UUID viewerId) {
        return answerRepository.findByQuestionIdOrderByAcceptedDescUpvoteCountDescCreatedAtAsc(questionId).stream()
                .map(a -> toAnswerResponse(a, viewerId))
                .toList();
    }

    @Transactional
    public AnswerResponse submitAnswer(UUID questionId, UUID authorId, CreateAnswerRequest req) {
        Question q = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found"));
        User author = userRepository.findById(authorId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Answer answer = answerRepository.save(Answer.builder()
                .question(q)
                .author(author)
                .body(req.body().trim())
                .build());

        q.setAnswerCount(q.getAnswerCount() + 1);
        questionRepository.save(q);

        if (!q.getAuthor().getId().equals(authorId)) {
            notificationService.notify(
                    q.getAuthor().getId(),
                    NotificationType.QUESTION_ANSWER,
                    "New answer to your question",
                    author.getFullName() + " answered: " + q.getTitle(),
                    "/qa"
            );
        }
        for (QuestionFollow f : followRepository.findByQuestionId(questionId)) {
            if (!f.getUserId().equals(authorId) && !f.getUserId().equals(q.getAuthor().getId())) {
                notificationService.notify(
                        f.getUserId(),
                        NotificationType.QUESTION_ANSWER,
                        "New answer on followed question",
                        author.getFullName() + " answered: " + q.getTitle(),
                        "/qa"
                );
            }
        }

        return toAnswerResponse(answer, authorId);
    }

    @Transactional
    public AnswerResponse toggleUpvoteAnswer(UUID answerId, UUID userId) {
        Answer answer = answerRepository.findById(answerId)
                .orElseThrow(() -> new ResourceNotFoundException("Answer not found"));

        if (answerVoteRepository.existsByAnswerIdAndUserId(answerId, userId)) {
            answerVoteRepository.deleteByAnswerIdAndUserId(answerId, userId);
            answer.setUpvoteCount(Math.max(0, answer.getUpvoteCount() - 1));
            addReputation(answer.getAuthor().getId(), -5);
        } else {
            answerVoteRepository.save(new AnswerVote(answerId, userId, null));
            answer.setUpvoteCount(answer.getUpvoteCount() + 1);
            addReputation(answer.getAuthor().getId(), 5);
        }
        return toAnswerResponse(answerRepository.save(answer), userId);
    }

    @Transactional
    public QuestionResponse acceptAnswer(UUID questionId, UUID answerId, UUID userId) {
        Question q = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found"));
        if (!q.getAuthor().getId().equals(userId)) {
            throw new ForbiddenException("Only the question author can accept an answer.");
        }
        Answer answer = answerRepository.findById(answerId)
                .orElseThrow(() -> new ResourceNotFoundException("Answer not found"));
        if (!answer.getQuestion().getId().equals(questionId)) {
            throw new BadRequestException("Answer does not belong to this question.");
        }

        if (q.getAcceptedAnswerId() != null) {
            answerRepository.findById(q.getAcceptedAnswerId()).ifPresent(prev -> {
                prev.setAccepted(false);
                answerRepository.save(prev);
            });
        }

        answer.setAccepted(true);
        answerRepository.save(answer);

        q.setAcceptedAnswerId(answerId);
        q.setSolved(true);
        questionRepository.save(q);

        addReputation(answer.getAuthor().getId(), 15);
        return toQuestionResponse(q, userId);
    }

    @Transactional
    public boolean toggleFollow(UUID questionId, UUID userId) {
        if (!questionRepository.existsById(questionId)) {
            throw new ResourceNotFoundException("Question not found");
        }
        if (followRepository.existsByQuestionIdAndUserId(questionId, userId)) {
            followRepository.deleteByQuestionIdAndUserId(questionId, userId);
            return false;
        } else {
            followRepository.save(new QuestionFollow(questionId, userId, null));
            return true;
        }
    }

    @Transactional(readOnly = true)
    public List<ContributorResponse> topContributors(int limit) {
        return profileRepository.findAll(PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "reputationPoints")))
                .stream()
                .map(p -> new ContributorResponse(
                        p.getUser().getId(),
                        p.getUser().getFullName(),
                        p.getUniversity() != null ? p.getUniversity().getShortCode() : null,
                        p.getReputationPoints()
                ))
                .toList();
    }

    private void addReputation(UUID userId, int delta) {
        profileRepository.findByUserId(userId).ifPresent(p -> {
            p.setReputationPoints(Math.max(0, p.getReputationPoints() + delta));
            profileRepository.save(p);
        });
    }

    private QuestionResponse toQuestionResponse(Question q, UUID viewerId) {
        List<String> tagList = q.getTags() == null || q.getTags().isBlank()
                ? List.of()
                : Arrays.stream(q.getTags().split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList();
        boolean followed = viewerId != null && followRepository.existsByQuestionIdAndUserId(q.getId(), viewerId);
        return new QuestionResponse(
                q.getId(), q.getAuthor().getId(), q.getAuthor().getFullName(),
                q.getTitle(), q.getBody(), q.getCourseCode(), tagList,
                q.getUpvoteCount(), q.getAnswerCount(), q.getAcceptedAnswerId(), q.isSolved(), followed, q.getCreatedAt()
        );
    }

    private AnswerResponse toAnswerResponse(Answer a, UUID viewerId) {
        boolean upvoted = viewerId != null && answerVoteRepository.existsByAnswerIdAndUserId(a.getId(), viewerId);
        return new AnswerResponse(
                a.getId(), a.getQuestion().getId(), a.getAuthor().getId(), a.getAuthor().getFullName(),
                a.getBody(), a.getUpvoteCount(), a.isAccepted(), upvoted, a.getCreatedAt()
        );
    }
}
