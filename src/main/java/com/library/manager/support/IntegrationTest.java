package com.library.manager.support;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.time.Instant;
import java.time.ZoneId;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Base for tests that go through the real HTTP layer, services, Flyway schema and an H2 database.
 *
 * Deliberately NOT @Transactional: a test transaction would wrap the service transactions,
 * so rollback (rule 7) and row locks could not be tested honestly. Tables are emptied before each test instead.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(IntegrationTest.ClockTestConfig.class)
public abstract class IntegrationTest {

    /** 1 Dec 2026, 10:00 in India. */
    protected static final Instant START = Instant.parse("2026-12-01T04:30:00Z");
    protected static final ZoneId ZONE = ZoneId.of("Asia/Kolkata");

    @Autowired
    protected MockMvc mockMvc;

    @Autowired
    protected ObjectMapper objectMapper;

    @Autowired
    protected JdbcTemplate jdbcTemplate;

    @Autowired
    protected MutableClock clock;

    @TestConfiguration
    static class ClockTestConfig {

        @Bean
        @Primary
        MutableClock testClock() {
            return new MutableClock(START, ZONE);
        }
    }

    @BeforeEach
    void resetDatabaseAndClock() {
        jdbcTemplate.execute("DELETE FROM members");
        clock.setInstant(START);
    }

    // ---------- helpers shared by the API tests ----------

    protected ResultActions postJson(String url, Object body) throws Exception {
        return mockMvc.perform(post(url)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)));
    }

    protected long createMember(String name, String email) throws Exception {
        return idOf(postJson("/api/v1/members", Map.of("name", name, "email", email, "phone", "9876543210"))
                .andExpect(status().isCreated()));
    }

    protected long createBook(String title, String author, String isbn, int copies) throws Exception {
        return idOf(postJson("/api/v1/books",
                Map.of("title", title, "author", author, "isbn", isbn, "totalCopies", copies))
                .andExpect(status().isCreated()));
    }

    protected ResultActions issue(long memberId, long bookId) throws Exception {
        return postJson("/api/v1/loans", Map.of("memberId", memberId, "bookId", bookId));
    }

    protected long issueOk(long memberId, long bookId) throws Exception {
        return idOf(issue(memberId, bookId).andExpect(status().isCreated()));
    }

    protected ResultActions returnLoan(long loanId) throws Exception {
        return mockMvc.perform(post("/api/v1/loans/{id}/return", loanId));
    }

    protected int availableCopies(long bookId) {
        Integer copies = jdbcTemplate.queryForObject("SELECT available_copies FROM books WHERE id = ?", Integer.class, bookId);
        return copies == null ? -1 : copies;
    }

    protected long idOf(ResultActions result) throws Exception {
        JsonNode json = objectMapper.readTree(result.andReturn().getResponse().getContentAsString());
        return json.get("id").asLong();
    }
}