package et.smartcampus.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import et.smartcampus.auth.dto.AuthDtos.LoginRequest;
import et.smartcampus.auth.dto.AuthDtos.RegisterRequest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void registerAndLoginBduFreshmanSucceeds() throws Exception {
        UUID bduId = UUID.fromString("22222222-2222-2222-2222-222222222201");
        UUID fcId = UUID.fromString("33333333-3333-3333-3333-333333333302");
        UUID itId = UUID.fromString("44444444-4444-4444-4444-444444444401");

        RegisterRequest register = new RegisterRequest(
                "Abebe Kebede",
                "abebe.bdu@test.et",
                "SecurePass123!",
                bduId,
                fcId,
                itId,
                1,
                null
        );

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(register)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.data.user.roles[0]").value("STUDENT"));

        LoginRequest login = new LoginRequest("abebe.bdu@test.et", "SecurePass123!");
        String loginBody = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(login)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
                .andReturn().getResponse().getContentAsString();

        String token = objectMapper.readTree(loginBody).path("data").path("accessToken").asText();

        mockMvc.perform(get("/api/v1/profiles/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.universityShortCode").value("BDU"))
                .andExpect(jsonPath("$.data.departmentName").value("Information Technology"))
                .andExpect(jsonPath("$.data.academicYear").value(1));
    }
}
