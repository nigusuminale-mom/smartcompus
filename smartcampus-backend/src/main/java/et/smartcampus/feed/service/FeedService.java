package et.smartcampus.feed.service;

import et.smartcampus.common.dto.PageResponse;
import et.smartcampus.common.exception.ForbiddenException;
import et.smartcampus.common.exception.ResourceNotFoundException;
import et.smartcampus.community.model.Community;
import et.smartcampus.community.repository.CommunityRepository;
import et.smartcampus.feed.dto.FeedDtos.*;
import et.smartcampus.feed.model.*;
import et.smartcampus.feed.repository.*;
import et.smartcampus.profile.model.StudentProfile;
import et.smartcampus.profile.repository.StudentProfileRepository;
import et.smartcampus.user.model.User;
import et.smartcampus.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class FeedService {

    private final PostRepository postRepository;
    private final PostReactionRepository reactionRepository;
    private final CommentRepository commentRepository;
    private final SavedPostRepository savedPostRepository;
    private final UserRepository userRepository;
    private final CommunityRepository communityRepository;
    private final StudentProfileRepository profileRepository;

    @Transactional(readOnly = true)
    public PageResponse<PostResponse> getFeed(UUID viewerId, PostCategory category, UUID communityId, String q, int page, int size) {
        var result = postRepository.findFeed(category, communityId, (q == null || q.isBlank()) ? null : q.trim(), PageRequest.of(page, size));
        return PageResponse.from(result.map(p -> toResponse(p, viewerId)));
    }

    @Transactional(readOnly = true)
    public PageResponse<PostResponse> getSavedPosts(UUID viewerId, int page, int size) {
        return PageResponse.from(postRepository.findSavedByUser(viewerId, PageRequest.of(page, size))
                .map(p -> toResponse(p, viewerId)));
    }

    @Transactional
    public PostResponse createPost(UUID authorId, CreatePostRequest req) {
        User author = userRepository.findById(authorId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Community community = req.communityId() != null
                ? communityRepository.findById(req.communityId())
                        .orElseThrow(() -> new ResourceNotFoundException("Community not found"))
                : null;

        Post post = Post.builder()
                .author(author)
                .community(community)
                .category(req.category())
                .title(req.title())
                .content(req.content().trim())
                .mediaUrl(req.mediaUrl())
                .build();
        post = postRepository.save(post);
        return toResponse(post, authorId);
    }

    @Transactional
    public void deletePost(UUID postId, UUID userId, boolean isAdminOrMod) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found"));
        if (!post.getAuthor().getId().equals(userId) && !isAdminOrMod) {
            throw new ForbiddenException("You cannot delete another user's post.");
        }
        postRepository.delete(post);
    }

    @Transactional
    public PostResponse toggleReaction(UUID postId, UUID userId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found"));
        if (reactionRepository.existsByPostIdAndUserId(postId, userId)) {
            reactionRepository.deleteByPostIdAndUserId(postId, userId);
            post.setReactionCount(Math.max(0, post.getReactionCount() - 1));
        } else {
            reactionRepository.save(PostReaction.builder().postId(postId).userId(userId).reactionType("LIKE").build());
            post.setReactionCount(post.getReactionCount() + 1);
        }
        return toResponse(postRepository.save(post), userId);
    }

    @Transactional
    public boolean toggleBookmark(UUID postId, UUID userId) {
        if (!postRepository.existsById(postId)) {
            throw new ResourceNotFoundException("Post not found");
        }
        if (savedPostRepository.existsByUserIdAndPostId(userId, postId)) {
            savedPostRepository.deleteByUserIdAndPostId(userId, postId);
            return false;
        } else {
            savedPostRepository.save(SavedPost.builder().userId(userId).postId(postId).build());
            return true;
        }
    }

    @Transactional(readOnly = true)
    public List<CommentResponse> getComments(UUID postId) {
        return commentRepository.findByPostIdOrderByCreatedAtAsc(postId).stream()
                .map(c -> new CommentResponse(
                        c.getId(),
                        c.getPost().getId(),
                        c.getAuthor().getId(),
                        c.getAuthor().getFullName(),
                        c.getParentCommentId(),
                        c.getContent(),
                        c.getCreatedAt()
                ))
                .toList();
    }

    @Transactional
    public CommentResponse addComment(UUID postId, UUID authorId, CreateCommentRequest req) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found"));
        User author = userRepository.findById(authorId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Comment comment = Comment.builder()
                .post(post)
                .author(author)
                .parentCommentId(req.parentCommentId())
                .content(req.content().trim())
                .build();
        comment = commentRepository.save(comment);

        post.setCommentCount(post.getCommentCount() + 1);
        postRepository.save(post);

        return new CommentResponse(
                comment.getId(),
                post.getId(),
                author.getId(),
                author.getFullName(),
                comment.getParentCommentId(),
                comment.getContent(),
                comment.getCreatedAt()
        );
    }

    private PostResponse toResponse(Post p, UUID viewerId) {
        StudentProfile authorProfile = profileRepository.findByUserId(p.getAuthor().getId()).orElse(null);
        boolean liked = viewerId != null && reactionRepository.existsByPostIdAndUserId(p.getId(), viewerId);
        boolean saved = viewerId != null && savedPostRepository.existsByUserIdAndPostId(viewerId, p.getId());

        return new PostResponse(
                p.getId(),
                p.getAuthor().getId(),
                p.getAuthor().getFullName(),
                authorProfile != null && authorProfile.getUniversity() != null ? authorProfile.getUniversity().getShortCode() : null,
                authorProfile != null && authorProfile.getDepartment() != null ? authorProfile.getDepartment().getName() : null,
                authorProfile != null ? authorProfile.getAcademicYear() : null,
                p.getCommunity() != null ? p.getCommunity().getId() : null,
                p.getCommunity() != null ? p.getCommunity().getName() : null,
                p.getCategory(),
                p.getTitle(),
                p.getContent(),
                p.getMediaUrl(),
                p.getReactionCount(),
                p.getCommentCount(),
                liked,
                saved,
                p.getCreatedAt()
        );
    }
}
