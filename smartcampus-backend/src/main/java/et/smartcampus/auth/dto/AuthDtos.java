package et.smartcampus.auth.dto;

import jakarta.validation.constraints.*;

import java.util.List;
import java.util.UUID;

public final class AuthDtos {
    private AuthDtos() {}

    public record RegisterRequest(
            @NotBlank @Size(min = 2, max = 150) String fullName,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 8, max = 100) String password,
            UUID universityId,
            UUID facultyId,
            UUID departmentId,
            @Min(1) @Max(7) Integer academicYear,
            String accountType
    ) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record RefreshRequest(@NotBlank String refreshToken) {}

    public record VerifyEmailRequest(@NotBlank String token) {}

    public record ForgotPasswordRequest(@NotBlank @Email String email) {}

    public record ResetPasswordRequest(
            @NotBlank String token,
            @NotBlank @Size(min = 8, max = 100) String newPassword
    ) {}

    public record UserSummary(
            UUID id,
            String fullName,
            String email,
            boolean emailVerified,
            List<String> roles
    ) {}

    public record AuthResponse(
            String accessToken,
            String refreshToken,
            UserSummary user
    ) {}
}
