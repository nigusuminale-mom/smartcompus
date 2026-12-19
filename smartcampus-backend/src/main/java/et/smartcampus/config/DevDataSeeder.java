package et.smartcampus.config;

import et.smartcampus.academic.repository.*;
import et.smartcampus.community.model.Community;
import et.smartcampus.community.model.CommunityMember;
import et.smartcampus.community.model.CommunityType;
import et.smartcampus.community.repository.CommunityMemberRepository;
import et.smartcampus.community.repository.CommunityRepository;
import et.smartcampus.feed.model.Post;
import et.smartcampus.feed.model.PostCategory;
import et.smartcampus.feed.repository.PostRepository;
import et.smartcampus.profile.model.StudentProfile;
import et.smartcampus.profile.model.VerificationStatus;
import et.smartcampus.profile.repository.StudentProfileRepository;
import et.smartcampus.user.model.RoleName;
import et.smartcampus.user.model.User;
import et.smartcampus.user.repository.RoleRepository;
import et.smartcampus.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Component
@Profile("dev")
@RequiredArgsConstructor
public class DevDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final StudentProfileRepository profileRepository;
    private final UniversityRepository universityRepository;
    private final FacultyRepository facultyRepository;
    private final DepartmentRepository departmentRepository;
    private final SkillRepository skillRepository;
    private final CommunityRepository communityRepository;
    private final CommunityMemberRepository communityMemberRepository;
    private final PostRepository postRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) return;

        var bdu = universityRepository.findById(UUID.fromString("22222222-2222-2222-2222-222222222201")).orElse(null);
        var aau = universityRepository.findById(UUID.fromString("22222222-2222-2222-2222-222222222202")).orElse(null);
        var fc = facultyRepository.findById(UUID.fromString("33333333-3333-3333-3333-333333333302")).orElse(null);
        var bit = facultyRepository.findById(UUID.fromString("33333333-3333-3333-3333-333333333301")).orElse(null);
        var itDept = departmentRepository.findById(UUID.fromString("44444444-4444-4444-4444-444444444401")).orElse(null);
        var ceDept = departmentRepository.findById(UUID.fromString("44444444-4444-4444-4444-444444444404")).orElse(null);
        var csAauDept = departmentRepository.findById(UUID.fromString("44444444-4444-4444-4444-444444444407")).orElse(null);

        var allSkills = skillRepository.findAll();

        var seniorRole = roleRepository.findByName(RoleName.SENIOR_STUDENT).orElseThrow();
        var adminRole = roleRepository.findByName(RoleName.ADMIN).orElseThrow();
        var tutorRole = roleRepository.findByName(RoleName.TUTOR).orElseThrow();

        User dawit = userRepository.save(User.builder()
                .email("dawit.bdu@smartcampus.et")
                .passwordHash(passwordEncoder.encode("SmartCampus2026!"))
                .fullName("Dawit Tadesse")
                .emailVerified(true)
                .roles(Set.of(seniorRole, tutorRole))
                .skills(new HashSet<>(allSkills.stream().limit(4).toList()))
                .build());

        profileRepository.save(StudentProfile.builder()
                .user(dawit)
                .university(bdu)
                .faculty(bit)
                .department(ceDept)
                .academicYear(5)
                .bio("5th-year Computer Engineering student at Bahir Dar University (BiT). Passionate about Java, Cybersecurity, React, and mentoring freshmen.")
                .coursesStudying("Distributed Systems, Network Security, Embedded Systems")
                .experienceSummary("Backend Intern at Ethiopian Tech Startup; Campus Cyber Club Lead")
                .mentoringAvailable(true)
                .reputationPoints(340)
                .verificationStatus(VerificationStatus.VERIFIED)
                .build());

        User mekdes = userRepository.save(User.builder()
                .email("mekdes.it@smartcampus.et")
                .passwordHash(passwordEncoder.encode("SmartCampus2026!"))
                .fullName("Mekdes Alemu")
                .emailVerified(true)
                .roles(Set.of(seniorRole))
                .skills(new HashSet<>(allSkills.stream().skip(2).limit(4).toList()))
                .build());

        profileRepository.save(StudentProfile.builder()
                .user(mekdes)
                .university(bdu)
                .faculty(fc)
                .department(itDept)
                .academicYear(4)
                .bio("4th-year IT student at BDU. Happy to help 1st and 2nd year students with Data Structures, Java OOP, and Web Dev.")
                .mentoringAvailable(true)
                .reputationPoints(215)
                .verificationStatus(VerificationStatus.VERIFIED)
                .build());

        User yonas = userRepository.save(User.builder()
                .email("yonas.aau@smartcampus.et")
                .passwordHash(passwordEncoder.encode("SmartCampus2026!"))
                .fullName("Yonas Bekele")
                .emailVerified(true)
                .roles(Set.of(seniorRole, adminRole))
                .skills(new HashSet<>(allSkills.stream().skip(4).limit(4).toList()))
                .build());

        profileRepository.save(StudentProfile.builder()
                .user(yonas)
                .university(aau)
                .department(csAauDept)
                .academicYear(4)
                .bio("Computer Science senior at AAU. Exploring AI/ML and Ethiopian NLP.")
                .mentoringAvailable(true)
                .reputationPoints(410)
                .verificationStatus(VerificationStatus.VERIFIED)
                .build());

        Community bduIt = communityRepository.save(Community.builder()
                .name("Bahir Dar University IT")
                .slug("bahir-dar-university-it")
                .type(CommunityType.DEPARTMENT)
                .university(bdu)
                .department(itDept)
                .createdBy(mekdes)
                .description("Official hub for BDU Information Technology students across all years. Ask course questions, share notes, and connect with seniors.")
                .rules("1. Be respectful. 2. Share original study guides only. 3. Help freshmen thrive.")
                .memberCount(2)
                .build());
        communityMemberRepository.save(new CommunityMember(bduIt.getId(), mekdes.getId(), "ADMIN", null));
        communityMemberRepository.save(new CommunityMember(bduIt.getId(), dawit.getId(), "MEMBER", null));

        Community cyberEt = communityRepository.save(Community.builder()
                .name("Ethiopian Cybersecurity Community")
                .slug("ethiopian-cybersecurity-community")
                .type(CommunityType.SKILL)
                .createdBy(dawit)
                .description("CTF challenges, ethical hacking, network security, and defensive engineering for Ethiopian university students.")
                .rules("Ethical & educational security discussions only.")
                .memberCount(2)
                .build());
        communityMemberRepository.save(new CommunityMember(cyberEt.getId(), dawit.getId(), "ADMIN", null));
        communityMemberRepository.save(new CommunityMember(cyberEt.getId(), yonas.getId(), "MEMBER", null));

        Community freshman = communityRepository.save(Community.builder()
                .name("Freshman Student Support")
                .slug("freshman-student-support")
                .type(CommunityType.ACADEMIC_YEAR)
                .createdBy(mekdes)
                .description("First-year survival guide: campus life, study habits, programming basics, and finding mentors.")
                .memberCount(1)
                .build());
        communityMemberRepository.save(new CommunityMember(freshman.getId(), mekdes.getId(), "ADMIN", null));

        postRepository.saveAll(List.of(
                Post.builder()
                        .author(dawit)
                        .community(bduIt)
                        .category(PostCategory.UNIVERSITY_LIFE)
                        .title("Welcome to Bahir Dar University Computing & BiT Freshmen!")
                        .content("If you just joined BDU IT, CS, SE, or Computer Engineering, feel free to ask any questions about first-year courses, C++/Java labs, or campus life. Seniors here are ready to mentor you!")
                        .build(),
                Post.builder()
                        .author(mekdes)
                        .community(freshman)
                        .category(PostCategory.PROGRAMMING)
                        .title("How to master Data Structures & Algorithms in 2nd Year")
                        .content("Start with arrays, linked lists, stacks, and queues in C++ or Java before jumping into graphs and dynamic programming. Consistency beats cramming before finals.")
                        .build(),
                Post.builder()
                        .author(yonas)
                        .category(PostCategory.ARTIFICIAL_INTELLIGENCE)
                        .title("Building Amharic NLP datasets with Ethiopian university students")
                        .content("Looking for collaborators from BDU, AAU, AASTU, and Jimma who are interested in open-source Amharic & Afan Oromo language tools.")
                        .build()
        ));
    }
}
