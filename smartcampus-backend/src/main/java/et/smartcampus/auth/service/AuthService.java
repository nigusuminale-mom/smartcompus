package et.smartcampus.auth.service;

import et.smartcampus.academic.repository.*;
import et.smartcampus.auth.dto.AuthDtos.*;
import et.smartcampus.auth.model.RefreshToken;
import et.smartcampus.auth.repository.RefreshTokenRepository;
import et.smartcampus.common.exception.BadRequestException;
import et.smartcampus.common.exception.ForbiddenException;
import et.smartcampus.common.exception.UnauthorizedException;
import et.smartcampus.profile.model.StudentProfile;
import et.smartcampus.profile.repository.StudentProfileRepository;
import et.smartcampus.security.JwtService;
import et.smartcampus.security.UserPrincipal;
import et.smartcampus.user.model.Role;
import et.smartcampus.user.model.RoleName;
import et.smartcampus.user.model.User;
import et.smartcampus.user.repository.RoleRepository;
import et.smartcampus.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final StudentProfileRepository profileRepository;
    private final UniversityRepository universityRepository;
    private final FacultyRepository facultyRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Value("${app.jwt.refresh-token-expiration-ms}")
    private long refreshExpirationMs;

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmailIgnoreCase(req.email())) {
            throw new BadRequestException("An account with this email already exists.");
        }

        int year = req.academicYear() != null ? req.academicYear() : 1;
        RoleName roleName = resolvePublicRole(req.accountType(), year);
        Role role = roleRepository.findByName(roleName)
                .orElseThrow(() -> new IllegalStateException("Role not seeded: " + roleName));

        User user = User.builder()
                .email(req.email().trim().toLowerCase())
                .passwordHash(passwordEncoder.encode(req.password()))
                .fullName(req.fullName().trim())
                .emailVerified(false)
                .verificationToken(UUID.randomUUID().toString())
                .roles(Set.of(role))
                .build();

        user = userRepository.save(user);

        StudentProfile profile = StudentProfile.builder()
                .user(user)
                .academicYear(year)
                .university(req.universityId() != null ? universityRepository.findById(req.universityId()).orElse(null) : null)
                .faculty(req.facultyId() != null ? facultyRepository.findById(req.facultyId()).orElse(null) : null)
                .department(req.departmentId() != null ? departmentRepository.findById(req.departmentId()).orElse(null) : null)
                .build();
        profileRepository.save(profile);

        return issueTokens(user);
    }

    @Transactional
    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password."));

        if (user.isSuspended() || !user.isActive()) {
            throw new ForbiddenException("Account is suspended or inactive.");
        }

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(user.getEmail(), req.password()));

        return issueTokens(user);
    }

    @Transactional
    public AuthResponse refresh(RefreshRequest req) {
        RefreshToken existing = refreshTokenRepository.findByToken(req.refreshToken())
                .orElseThrow(() -> new UnauthorizedException("Invalid refresh token."));

        if (existing.isRevoked() || existing.getExpiresAt().isBefore(Instant.now())) {
            throw new UnauthorizedException("Refresh token expired or revoked.");
        }

        existing.setRevoked(true);
        refreshTokenRepository.save(existing);

        return issueTokens(existing.getUser());
    }

    @Transactional
    public void verifyEmail(String token) {
        User user = userRepository.findByVerificationToken(token)
                .orElseThrow(() -> new BadRequestException("Invalid verification token."));
        user.setEmailVerified(true);
        user.setVerificationToken(null);
        userRepository.save(user);
    }

    @Transactional
    public void forgotPassword(String email) {
        userRepository.findByEmailIgnoreCase(email).ifPresent(user -> {
            user.setResetToken(UUID.randomUUID().toString());
            user.setResetTokenExpiresAt(Instant.now().plus(1, ChronoUnit.HOURS));
            userRepository.save(user);
        });
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest req) {
        User user = userRepository.findByResetToken(req.token())
                .orElseThrow(() -> new BadRequestException("Invalid password reset token."));

        if (user.getResetTokenExpiresAt() == null || user.getResetTokenExpiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("Password reset token has expired.");
        }

        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        user.setResetToken(null);
        user.setResetTokenExpiresAt(null);
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public UserSummary getCurrentUser(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UnauthorizedException("User not found."));
        return toSummary(user);
    }

    private AuthResponse issueTokens(User user) {
        UserPrincipal principal = new UserPrincipal(user);
        String accessToken = jwtService.generateAccessToken(principal);

        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .token(UUID.randomUUID().toString() + "-" + UUID.randomUUID())
                .expiresAt(Instant.now().plusMillis(refreshExpirationMs))
                .build();
        refreshTokenRepository.save(refreshToken);

        return new AuthResponse(accessToken, refreshToken.getToken(), toSummary(user));
    }

    private UserSummary toSummary(User user) {
        return new UserSummary(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.isEmailVerified(),
                user.getRoles().stream().map(r -> r.getName().name()).toList()
        );
    }

    private RoleName resolvePublicRole(String accountType, int year) {
        if (accountType != null) {
            return switch (accountType.toUpperCase()) {
                case "PROFESSIONAL" -> RoleName.PROFESSIONAL;
                case "TUTOR" -> RoleName.TUTOR;
                case "INSTITUTION" -> RoleName.INSTITUTION;
                case "EMPLOYER" -> RoleName.EMPLOYER;
                case "SENIOR_STUDENT" -> RoleName.SENIOR_STUDENT;
                default -> year >= 3 ? RoleName.SENIOR_STUDENT : RoleName.STUDENT;
            };
        }
        return year >= 3 ? RoleName.SENIOR_STUDENT : RoleName.STUDENT;
    }
}
