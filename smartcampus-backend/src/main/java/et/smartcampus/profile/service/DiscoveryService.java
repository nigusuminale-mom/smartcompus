package et.smartcampus.profile.service;

import et.smartcampus.academic.model.Interest;
import et.smartcampus.academic.model.Skill;
import et.smartcampus.common.dto.PageResponse;
import et.smartcampus.common.exception.ResourceNotFoundException;
import et.smartcampus.profile.dto.ProfileDtos.ProfileResponse;
import et.smartcampus.profile.model.StudentProfile;
import et.smartcampus.profile.model.VerificationStatus;
import et.smartcampus.profile.repository.StudentProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DiscoveryService {

    private final StudentProfileRepository profileRepository;
    private final ProfileService profileService;

    public List<ProfileResponse> recommendForStudent(UUID currentUserId, int limit) {
        StudentProfile me = profileRepository.findByUserId(currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));

        UUID myUniId = me.getUniversity() != null ? me.getUniversity().getId() : null;
        String myDeptName = me.getDepartment() != null ? me.getDepartment().getName().toLowerCase() : "";
        Set<UUID> mySkills = me.getUser().getSkills().stream().map(Skill::getId).collect(Collectors.toSet());
        Set<UUID> myInterests = me.getUser().getInterests().stream().map(Interest::getId).collect(Collectors.toSet());

        List<StudentProfile> candidates = profileRepository.findAllActiveCandidates(currentUserId);

        return candidates.stream()
                .filter(c -> profileService.canViewProfile(c, myUniId))
                .map(c -> scoreCandidate(c, me, myUniId, myDeptName, mySkills, myInterests))
                .sorted(Comparator.comparingInt(ScoredProfile::score).reversed())
                .limit(limit)
                .map(sp -> profileService.toResponse(sp.profile(), false, sp.score(), sp.reason()))
                .toList();
    }

    public PageResponse<ProfileResponse> search(UUID universityId, UUID departmentId, Integer minYear,
                                                boolean mentoringOnly, String q, int page, int size) {
        Page<StudentProfile> result = profileRepository.searchProfiles(
                universityId, departmentId, minYear, mentoringOnly,
                (q == null || q.isBlank()) ? null : q.trim(),
                PageRequest.of(page, size));
        return PageResponse.from(result.map(p -> profileService.toResponse(p, false, null, null)));
    }

    private ScoredProfile scoreCandidate(StudentProfile c, StudentProfile me, UUID myUniId,
                                         String myDeptName, Set<UUID> mySkills, Set<UUID> myInterests) {
        int score = 0;
        List<String> reasons = new ArrayList<>();

        if (myUniId != null && c.getUniversity() != null && myUniId.equals(c.getUniversity().getId())) {
            score += 30;
            reasons.add("Same university (" + c.getUniversity().getShortCode() + ")");
        }

        if (c.getDepartment() != null && !myDeptName.isBlank()) {
            String theirDept = c.getDepartment().getName().toLowerCase();
            if (theirDept.equals(myDeptName)) {
                score += 35;
                reasons.add("Same department");
            } else if (isRelatedTechDept(myDeptName, theirDept)) {
                score += 15;
                reasons.add("Related computing field");
            }
        }

        if (c.getAcademicYear() > me.getAcademicYear() && c.getAcademicYear() >= 3) {
            score += 25;
            reasons.add("Senior student (Year " + c.getAcademicYear() + ")");
        }

        if (c.isMentoringAvailable()) {
            score += 15;
            reasons.add("Available for mentoring");
        }

        long sharedSkills = c.getUser().getSkills().stream().filter(s -> mySkills.contains(s.getId())).count();
        if (sharedSkills > 0) {
            score += (int) sharedSkills * 10;
            reasons.add(sharedSkills + " shared skill(s)");
        }

        long sharedInterests = c.getUser().getInterests().stream().filter(i -> myInterests.contains(i.getId())).count();
        if (sharedInterests > 0) {
            score += (int) sharedInterests * 8;
        }

        if (c.getVerificationStatus() == VerificationStatus.VERIFIED) {
            score += 10;
        }

        String reasonText = reasons.isEmpty() ? "Active student in Ethiopia" : String.join(" • ", reasons.stream().limit(2).toList());
        return new ScoredProfile(c, score, reasonText);
    }

    private boolean isRelatedTechDept(String d1, String d2) {
        List<String> tech = List.of("information technology", "computer science", "software engineering", "computer engineering", "cybersecurity");
        return tech.stream().anyMatch(d1::contains) && tech.stream().anyMatch(d2::contains);
    }

    private record ScoredProfile(StudentProfile profile, int score, String reason) {}
}
