package com.library.manager.controller;

import com.library.manager.support.IntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.util.List;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class BookApiTest extends IntegrationTest {

    @Test
    void create_setsAvailableCopiesToTotal() throws Exception {
        postJson("/api/v1/books", Map.of("title", "Wings of Fire", "author", "A. P. J. Abdul Kalam",
                "isbn", "9788173711466", "totalCopies", 4))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalCopies").value(4))
                .andExpect(jsonPath("$.availableCopies").value(4))
                .andExpect(jsonPath("$.categories.length()").value(0));
    }

    @Test
    void create_duplicateIsbn_returns409() throws Exception {
        createBook("Wings of Fire", "Kalam", "9788173711466", 1);

        postJson("/api/v1/books", Map.of("title", "Copy", "author", "Someone", "isbn", "9788173711466", "totalCopies", 1))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("DUPLICATE_ISBN"));
    }

    @Test
    void create_badIsbnAndZeroCopies_returns400() throws Exception {
        postJson("/api/v1/books", Map.of("title", "T", "author", "A", "isbn", "978-81", "totalCopies", 0))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.length()").value(2));
    }

    @Test
    void getAll_sortsByRequestedField() throws Exception {
        createBook("Alpha", "Writer", "1111111111", 1);
        createBook("Charlie", "Writer", "2222222222", 1);
        createBook("Bravo", "Writer", "3333333333", 1);

        mockMvc.perform(get("/api/v1/books").param("sort", "title,desc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].title").value("Charlie"))
                .andExpect(jsonPath("$.content[1].title").value("Bravo"))
                .andExpect(jsonPath("$.content[2].title").value("Alpha"));
    }

    @Test
    void search_matchesTitleOrAuthor_ignoringCase() throws Exception {
        createBook("The Hobbit", "J. R. R. Tolkien", "1111111111", 1);
        createBook("Godaan", "Premchand", "2222222222", 1);
        createBook("Tolkien: A Biography", "Humphrey Carpenter", "3333333333", 1);

        mockMvc.perform(get("/api/v1/books").param("q", "TOLKIEN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2));

        mockMvc.perform(get("/api/v1/books").param("q", "prem"))
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].title").value("Godaan"));
    }

    @Test
    void update_replacesDetails() throws Exception {
        long id = createBook("Old title", "Author", "1111111111", 2);

        mockMvc.perform(put("/api/v1/books/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "New title", "author", "Author", "isbn", "1111111111", "totalCopies", 5))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("New title"))
                .andExpect(jsonPath("$.availableCopies").value(5));
    }


    @Test
    void delete_softDeletes_thenBookIsGone() throws Exception {
        long id = createBook("Book", "Author", "1111111111", 1);

        mockMvc.perform(delete("/api/v1/books/{id}", id)).andExpect(status().isNoContent());
        mockMvc.perform(get("/api/v1/books/{id}", id)).andExpect(status().isNotFound());
    }


    @Test
    void assignCategories_replacesTheSetAndReturnsThemSortedByName() throws Exception {
        long bookId = createBook("Cosmos", "Carl Sagan", "1111111111", 1);
        long science = idOf(postJson("/api/v1/categories", Map.of("name", "Science")).andExpect(status().isCreated()));
        long classic = idOf(postJson("/api/v1/categories", Map.of("name", "Classic")).andExpect(status().isCreated()));

        mockMvc.perform(put("/api/v1/books/{id}/categories", bookId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("categoryIds", List.of(science, classic)))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.categories.length()").value(2))
                .andExpect(jsonPath("$.categories[0].name").value("Classic"))
                .andExpect(jsonPath("$.categories[1].name").value("Science"));

        // Replace, not append: sending only Science leaves only Science.
        mockMvc.perform(put("/api/v1/books/{id}/categories", bookId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("categoryIds", List.of(science)))))
                .andExpect(jsonPath("$.categories.length()").value(1))
                .andExpect(jsonPath("$.categories[0].name").value("Science"));
    }

    @Test
    void assignCategories_unknownCategory_returns404() throws Exception {
        long bookId = createBook("Cosmos", "Carl Sagan", "1111111111", 1);

        mockMvc.perform(put("/api/v1/books/{id}/categories", bookId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"categoryIds\":[424242]}"))
                .andExpect(status().isNotFound());
    }

    @Test
    void createCategory_duplicateName_returns409() throws Exception {
        postJson("/api/v1/categories", Map.of("name", "Fiction")).andExpect(status().isCreated());

        postJson("/api/v1/categories", Map.of("name", "fiction"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("DUPLICATE_CATEGORY"));
    }
}