package et.smartcampus.profile.service;

import et.smartcampus.academic.model.Interest;
import et.smartcampus.academic.model.Skill;
import et.smartcampus.academic.repository.*;
import et.smartcampus.common.exception.ResourceNotFoundException;
import et.smartcampus.profile.dto.ProfileDtos.*;
import et.smartcampus.profile.model.ProfileVisibility;
import et.smartcampus.profile.model.StudentProfile;
import et.smartcampus.profile.repository.StudentProfileRepository;
import et.smartcampus.user.model.User;
import et.smartcampus.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final StudentProfileRepository profileRepository;
    private final UserRepository userRepository;
    private final UniversityRepository universityRepository;
    private final FacultyRepository facultyRepository;
    private final DepartmentRepository departmentRepository;
    private final SkillRepository skillRepository;
    private final InterestRepository interestRepository;

    @Transactional(readOnly = true)
    public ProfileResponse getProfile(UUID targetUserId, UUID viewerId) {
        StudentProfile profile = profileRepository.findByUserId(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));
        return toResponse(profile, targetUserId.equals(viewerId), null, null);
    }

    @Transactional
    public ProfileResponse updateMyProfile(UUID userId, UpdateProfileRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        StudentProfile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));

        if (req.fullName() != null && !req.fullName().isBlank()) {
            user.setFullName(req.fullName().trim());
        }
        if (req.universityId() != null) {
            profile.setUniversity(universityRepository.findById(req.universityId())
                    .orElseThrow(() -> new ResourceNotFoundException("University not found")));
        }
        if (req.facultyId() != null) {
            profile.setFaculty(facultyRepository.findById(req.facultyId())
                    .orElseThrow(() -> new ResourceNotFoundException("Faculty not found")));
        }
        if (req.departmentId() != null) {
            profile.setDepartment(departmentRepository.findById(req.departmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found")));
        }
        if (req.academicYear() != null) profile.setAcademicYear(req.academicYear());
        if (req.bio() != null) profile.setBio(req.bio());
        if (req.avatarUrl() != null) profile.setAvatarUrl(req.avatarUrl());
        if (req.coursesStudying() != null) profile.setCoursesStudying(req.coursesStudying());
        if (req.experienceSummary() != null) profile.setExperienceSummary(req.experienceSummary());
        if (req.languages() != null) profile.setLanguages(req.languages());
        if (req.mentoringAvailable() != null) profile.setMentoringAvailable(req.mentoringAvailable());
        if (req.visibility() != null) profile.setVisibility(req.visibility());

        if (req.skillIds() != null) {
            user.setSkills(new HashSet<>(skillRepository.findAllById(req.skillIds())));
        }
        if (req.interestIds() != null) {
            user.setInterests(new HashSet<>(interestRepository.findAllById(req.interestIds())));
        }

        userRepository.save(user);
        StudentProfile saved = profileRepository.save(profile);
        return toResponse(saved, true, null, null);
    }

    public ProfileResponse toResponse(StudentProfile p, boolean includePrivateEmail, Integer score, String reason) {
        User u = p.getUser();
        return new ProfileResponse(
                u.getId(),
                u.getFullName(),
                includePrivateEmail ? u.getEmail() : null,
                p.getAvatarUrl(),
                p.getUniversity() != null ? p.getUniversity().getId() : null,
                p.getUniversity() != null ? p.getUniversity().getName() : null,
                p.getUniversity() != null ? p.getUniversity().getShortCode() : null,
                p.getFaculty() != null ? p.getFaculty().getId() : null,
                p.getFaculty() != null ? p.getFaculty().getName() : null,
                p.getDepartment() != null ? p.getDepartment().getId() : null,
                p.getDepartment() != null ? p.getDepartment().getName() : null,
                p.getAcademicYear(),
                p.getBio(),
                p.getCoursesStudying(),
                p.getExperienceSummary(),
                p.getLanguages(),
                p.isMentoringAvailable(),
                p.getConnectionCount(),
                p.getReputationPoints(),
                p.getVerificationStatus(),
                p.getVisibility(),
                u.getRoles().stream().map(r -> r.getName().name()).toList(),
                u.getSkills().stream().map(Skill::getName).sorted().toList(),
                u.getInterests().stream().map(Interest::getName).sorted().toList(),
                score,
                reason
        );
    }

    public boolean canViewProfile(StudentProfile target, UUID viewerUniversityId) {
        if (target.getVisibility() == ProfileVisibility.PUBLIC) return true;
        if (target.getVisibility() == ProfileVisibility.UNIVERSITY_ONLY) {
            return target.getUniversity() != null && target.getUniversity().getId().equals(viewerUniversityId);
        }
        return false;
    }
}
