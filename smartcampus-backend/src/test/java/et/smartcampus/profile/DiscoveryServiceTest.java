package et.smartcampus.profile;

import et.smartcampus.auth.dto.AuthDtos.RegisterRequest;
import et.smartcampus.auth.service.AuthService;
import et.smartcampus.profile.service.DiscoveryService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class DiscoveryServiceTest {

    @Autowired
    private AuthService authService;

    @Autowired
    private DiscoveryService discoveryService;

    @Test
    void recommendsSameUniversitySeniorAboveOtherUniversityFreshman() {
        UUID bduId = UUID.fromString("22222222-2222-2222-2222-222222222201");
        UUID aauId = UUID.fromString("22222222-2222-2222-2222-222222222202");
        UUID fcId = UUID.fromString("33333333-3333-3333-3333-333333333302");
        UUID itId = UUID.fromString("44444444-4444-4444-4444-444444444401");
        UUID csAauId = UUID.fromString("44444444-4444-4444-4444-444444444407");

        var freshman = authService.register(new RegisterRequest(
                "Freshman BDU", "fresh.disc@test.et", "Password123!", bduId, fcId, itId, 1, null));
        var seniorBdu = authService.register(new RegisterRequest(
                "Senior BDU", "senior.disc@test.et", "Password123!", bduId, fcId, itId, 4, null));
        authService.register(new RegisterRequest(
                "Freshman AAU", "aau.disc@test.et", "Password123!", aauId, null, csAauId, 1, null));

        var recommendations = discoveryService.recommendForStudent(freshman.user().id(), 10);
        assertThat(recommendations).isNotEmpty();
        assertThat(recommendations.getFirst().userId()).isEqualTo(seniorBdu.user().id());
        assertThat(recommendations.getFirst().matchScore()).isGreaterThan(50);
    }
}
