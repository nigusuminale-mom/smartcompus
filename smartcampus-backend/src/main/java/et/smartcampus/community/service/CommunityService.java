package et.smartcampus.community.service;

import et.smartcampus.academic.repository.DepartmentRepository;
import et.smartcampus.academic.repository.UniversityRepository;
import et.smartcampus.common.dto.PageResponse;
import et.smartcampus.common.exception.BadRequestException;
import et.smartcampus.common.exception.ResourceNotFoundException;
import et.smartcampus.community.dto.CommunityDtos.*;
import et.smartcampus.community.model.Community;
import et.smartcampus.community.model.CommunityMember;
import et.smartcampus.community.model.CommunityType;
import et.smartcampus.community.repository.CommunityMemberRepository;
import et.smartcampus.community.repository.CommunityRepository;
import et.smartcampus.user.model.User;
import et.smartcampus.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CommunityService {

    private final CommunityRepository communityRepository;
    private final CommunityMemberRepository memberRepository;
    private final UserRepository userRepository;
    private final UniversityRepository universityRepository;
    private final DepartmentRepository departmentRepository;

    @Transactional(readOnly = true)
    public PageResponse<CommunityResponse> listCommunities(UUID userId, CommunityType type, String q, int page, int size) {
        var result = communityRepository.search(type, (q == null || q.isBlank()) ? null : q.trim(), PageRequest.of(page, size));
        return PageResponse.from(result.map(c -> toResponse(c, userId)));
    }

    @Transactional(readOnly = true)
    public CommunityResponse getBySlug(String slug, UUID userId) {
        Community c = communityRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Community not found"));
        return toResponse(c, userId);
    }

    @Transactional
    public CommunityResponse createCommunity(UUID creatorId, CreateCommunityRequest req) {
        if (communityRepository.existsByNameIgnoreCase(req.name().trim())) {
            throw new BadRequestException("A community with this name already exists.");
        }
        User creator = userRepository.findById(creatorId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String slug = toSlug(req.name());
        Community community = Community.builder()
                .name(req.name().trim())
                .slug(slug)
                .type(req.type())
                .description(req.description().trim())
                .rules(req.rules())
                .createdBy(creator)
                .university(req.universityId() != null ? universityRepository.findById(req.universityId()).orElse(null) : null)
                .department(req.departmentId() != null ? departmentRepository.findById(req.departmentId()).orElse(null) : null)
                .memberCount(1)
                .build();

        community = communityRepository.save(community);
        memberRepository.save(CommunityMember.builder()
                .communityId(community.getId())
                .userId(creatorId)
                .role("ADMIN")
                .build());

        return toResponse(community, creatorId);
    }

    @Transactional
    public void join(UUID communityId, UUID userId) {
        Community c = communityRepository.findById(communityId)
                .orElseThrow(() -> new ResourceNotFoundException("Community not found"));
        if (!memberRepository.existsByCommunityIdAndUserId(communityId, userId)) {
            memberRepository.save(CommunityMember.builder()
                    .communityId(communityId)
                    .userId(userId)
                    .role("MEMBER")
                    .build());
            c.setMemberCount(c.getMemberCount() + 1);
            communityRepository.save(c);
        }
    }

    @Transactional
    public void leave(UUID communityId, UUID userId) {
        Community c = communityRepository.findById(communityId)
                .orElseThrow(() -> new ResourceNotFoundException("Community not found"));
        if (memberRepository.existsByCommunityIdAndUserId(communityId, userId)) {
            memberRepository.deleteByCommunityIdAndUserId(communityId, userId);
            c.setMemberCount(Math.max(0, c.getMemberCount() - 1));
            communityRepository.save(c);
        }
    }

    private CommunityResponse toResponse(Community c, UUID userId) {
        boolean joined = userId != null && memberRepository.existsByCommunityIdAndUserId(c.getId(), userId);
        return new CommunityResponse(
                c.getId(),
                c.getName(),
                c.getSlug(),
                c.getType(),
                c.getDescription(),
                c.getRules(),
                c.getUniversity() != null ? c.getUniversity().getName() : null,
                c.getDepartment() != null ? c.getDepartment().getName() : null,
                c.getMemberCount(),
                joined,
                c.getCreatedAt()
        );
    }

    private String toSlug(String name) {
        String base = name.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "");
        if (communityRepository.findBySlug(base).isPresent()) {
            return base + "-" + UUID.randomUUID().toString().substring(0, 6);
        }
        return base;
    }
}
