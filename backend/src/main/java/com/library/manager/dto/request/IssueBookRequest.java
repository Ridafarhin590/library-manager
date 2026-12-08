package com.library.manager.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record IssueBookRequest( //for book issue required IDs 

        @NotNull(message = "memberId is required")
        @Positive(message = "memberId must be positive")
        Long memberId,

        @NotNull(message = "bookId is required")
        @Positive(message = "bookId must be positive")
        Long bookId) {
}