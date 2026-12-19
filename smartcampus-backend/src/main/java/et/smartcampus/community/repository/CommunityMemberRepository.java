package et.smartcampus.community.repository;

import et.smartcampus.community.model.CommunityMember;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface CommunityMemberRepository extends JpaRepository<CommunityMember, CommunityMember.CommunityMemberId> {
    boolean existsByCommunityIdAndUserId(UUID communityId, UUID userId);
    void deleteByCommunityIdAndUserId(UUID communityId, UUID userId);
}
