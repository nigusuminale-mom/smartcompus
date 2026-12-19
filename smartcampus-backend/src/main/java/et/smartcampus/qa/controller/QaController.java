package et.smartcampus.qa.controller;

import et.smartcampus.common.dto.ApiResponse;
import et.smartcampus.common.dto.PageResponse;
import et.smartcampus.qa.dto.QaDtos.*;
import et.smartcampus.qa.service.QaService;
import et.smartcampus.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/qa")
@RequiredArgsConstructor
public class QaController {

    private final QaService qaService;

    @GetMapping("/questions")
    public ApiResponse<PageResponse<QuestionResponse>> listQuestions(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) Boolean solved,
            @RequestParam(required = false) String tag,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        return ApiResponse.ok(qaService.listQuestions(principal.getId(), solved, tag, q, page, Math.min(size, 50)));
    }

    @GetMapping("/questions/{id}")
    public ApiResponse<QuestionResponse> getQuestion(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(qaService.getQuestion(id, principal.getId()));
    }

    @PostMapping("/questions")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<QuestionResponse> ask(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateQuestionRequest request) {
        return ApiResponse.ok("Question posted", qaService.askQuestion(principal.getId(), request));
    }

    @GetMapping("/questions/{id}/answers")
    public ApiResponse<List<AnswerResponse>> getAnswers(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(qaService.getAnswers(id, principal.getId()));
    }

    @PostMapping("/questions/{id}/answers")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<AnswerResponse> answer(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateAnswerRequest request) {
        return ApiResponse.ok("Answer submitted", qaService.submitAnswer(id, principal.getId(), request));
    }

    @PostMapping("/answers/{answerId}/upvote")
    public ApiResponse<AnswerResponse> upvoteAnswer(
            @PathVariable UUID answerId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(qaService.toggleUpvoteAnswer(answerId, principal.getId()));
    }

    @PostMapping("/questions/{questionId}/accept/{answerId}")
    public ApiResponse<QuestionResponse> acceptAnswer(
            @PathVariable UUID questionId,
            @PathVariable UUID answerId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok("Accepted answer marked", qaService.acceptAnswer(questionId, answerId, principal.getId()));
    }

    @PostMapping("/questions/{questionId}/follow")
    public ApiResponse<Map<String, Boolean>> toggleFollow(
            @PathVariable UUID questionId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(Map.of("followed", qaService.toggleFollow(questionId, principal.getId())));
    }

    @GetMapping("/contributors")
    public ApiResponse<List<ContributorResponse>> topContributors(@RequestParam(defaultValue = "10") int limit) {
        return ApiResponse.ok(qaService.topContributors(Math.min(limit, 30)));
    }
}
