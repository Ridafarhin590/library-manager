package com.library.manager.dto.response;

import java.time.Instant;
import java.util.List;

public record BookResponse(
        Long id,
        String title,
        String author,
        String isbn,
        int totalCopies,
        int availableCopies,
        List<CategoryResponse> categories,
        Instant createdAt,
        Instant updatedAt) {
}