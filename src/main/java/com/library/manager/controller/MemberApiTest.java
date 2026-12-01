package com.library.manager.controller;

import com.library.manager.support.IntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItems;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class MemberApiTest extends IntegrationTest {

    @Test
    void create_returns201WithLocationAndNormalizedEmail() throws Exception {
        postJson("/api/v1/members", Map.of("name", "Ravi Kumar", "email", " Ravi@Mail.com ", "phone", "9876543210"))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", startsWith("http://localhost/api/v1/members/")))
                .andExpect(jsonPath("$.email").value("ravi@mail.com"))
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.createdAt").exists());
    }

    @Test
    void create_duplicateEmailInAnyCase_returns409() throws Exception {
        createMember("Ravi Kumar", "ravi@mail.com");

        postJson("/api/v1/members", Map.of("name", "Other", "email", "RAVI@mail.com", "phone", "9876543211"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("DUPLICATE_EMAIL"));
    }

    @Test
    void create_invalidFields_returns400WithEveryFieldError() throws Exception {
        postJson("/api/v1/members", Map.of("name", "", "email", "not-an-email", "phone", "12345"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.path").value("/api/v1/members"))
                .andExpect(jsonPath("$.fieldErrors[*].field", hasItems("name", "email", "phone")));
    }

    @Test
    void getAll_isPaged() throws Exception {
        createMember("Asha", "asha@mail.com");
        createMember("Bala", "bala@mail.com");
        createMember("Chitra", "chitra@mail.com");

        mockMvc.perform(get("/api/v1/members").param("page", "0").param("size", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(2))
                .andExpect(jsonPath("$.totalElements").value(3))
                .andExpect(jsonPath("$.totalPages").value(2))
                .andExpect(jsonPath("$.last").value(false));
    }

    @Test
    void getAll_unknownSortField_returns400() throws Exception {
        mockMvc.perform(get("/api/v1/members").param("sort", "password"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_SORT_FIELD"));
    }

    @Test
    void getById_unknown_returns404InTheCommonErrorFormat() throws Exception {
        mockMvc.perform(get("/api/v1/members/{id}", 999_999))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.error").value("Not Found"))
                .andExpect(jsonPath("$.code").value("RESOURCE_NOT_FOUND"))
                .andExpect(jsonPath("$.timestamp").exists());
    }

    @Test
    void put_replacesTheWholeMember() throws Exception {
        long id = createMember("Ravi", "ravi@mail.com");

        mockMvc.perform(put("/api/v1/members/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Ravi Kumar", "email", "ravi.k@mail.com", "phone", "9123456780", "status", "INACTIVE"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Ravi Kumar"))
                .andExpect(jsonPath("$.email").value("ravi.k@mail.com"))
                .andExpect(jsonPath("$.status").value("INACTIVE"));
    }

    @Test
    void put_withMissingField_returns400() throws Exception {
        long id = createMember("Ravi", "ravi@mail.com");

        mockMvc.perform(put("/api/v1/members/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("phone", "9123456780"))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void patch_onlyPhone_leavesOtherFieldsUnchanged() throws Exception {
        long id = createMember("Ravi", "ravi@mail.com");

        mockMvc.perform(patch("/api/v1/members/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"phone\":\"9000000001\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.phone").value("9000000001"))
                .andExpect(jsonPath("$.name").value("Ravi"))
                .andExpect(jsonPath("$.email").value("ravi@mail.com"));
    }

    @Test
    void patch_blankName_returns400() throws Exception {
        long id = createMember("Ravi", "ravi@mail.com");

        mockMvc.perform(patch("/api/v1/members/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"   \"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void patch_emailOfAnotherMember_returns409() throws Exception {
        createMember("Asha", "asha@mail.com");
        long id = createMember("Bala", "bala@mail.com");

        mockMvc.perform(patch("/api/v1/members/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"asha@mail.com\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("DUPLICATE_EMAIL"));
    }

    @Test
    void delete_isSoft_rowStaysWithIsDeletedTrue() throws Exception {
        long id = createMember("Ravi", "ravi@mail.com");

        mockMvc.perform(delete("/api/v1/members/{id}", id)).andExpect(status().isNoContent());
        mockMvc.perform(get("/api/v1/members/{id}", id)).andExpect(status().isNotFound());

        Boolean deleted = jdbcTemplate.queryForObject("SELECT is_deleted FROM members WHERE id = ?", Boolean.class, id);
        assertThat(deleted).isTrue();
    }
}