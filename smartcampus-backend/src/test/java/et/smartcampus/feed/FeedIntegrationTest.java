package et.smartcampus.feed;

import com.fasterxml.jackson.databind.ObjectMapper;
import et.smartcampus.auth.dto.AuthDtos.RegisterRequest;
import et.smartcampus.auth.service.AuthService;
import et.smartcampus.feed.dto.FeedDtos.CreateCommentRequest;
import et.smartcampus.feed.dto.FeedDtos.CreatePostRequest;
import et.smartcampus.feed.model.PostCategory;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class FeedIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private AuthService authService;

    @Test
    void createPostReactAndCommentFlow() throws Exception {
        var auth = authService.register(new RegisterRequest(
                "Feed Tester", "feed.tester@test.et", "Password123!", null, null, null, 2, null));

        var postReq = new CreatePostRequest(
                PostCategory.ACADEMIC_QUESTION,
                "Best Java resources for 2nd year?",
                "Looking for recommended textbooks or practice projects for OOP.",
                null,
                null
        );

        String postRes = mockMvc.perform(post("/api/v1/posts")
                        .header("Authorization", "Bearer " + auth.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(postReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.title").value("Best Java resources for 2nd year?"))
                .andReturn().getResponse().getContentAsString();

        String postId = objectMapper.readTree(postRes).path("data").path("id").asText();

        mockMvc.perform(post("/api/v1/posts/" + postId + "/react")
                        .header("Authorization", "Bearer " + auth.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.reactionCount").value(1));

        mockMvc.perform(post("/api/v1/posts/" + postId + "/comments")
                        .header("Authorization", "Bearer " + auth.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateCommentRequest("Try Effective Java!", null))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.content").value("Try Effective Java!"));

        mockMvc.perform(get("/api/v1/posts")
                        .header("Authorization", "Bearer " + auth.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].commentCount").value(1));
    }
}
