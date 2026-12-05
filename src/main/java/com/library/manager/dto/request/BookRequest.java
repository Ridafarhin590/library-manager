package com.library.manager.dto.request;

import com.library.manager.dto.ValidationPatterns;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Body for both POST /books and PUT /books/{id}. The fields are the same, so one DTO avoids duplication.
 * availableCopies is never sent by the client; the server derives it.
 */
public record BookRequest(

        @NotBlank(message = "title is required")
        @Size(max = 200, message = "title must be at most 200 characters")
        String title,

        @NotBlank(message = "author is required")
        @Size(max = 150, message = "author must be at most 150 characters")
        String author,

        @NotBlank(message = "isbn is required")
        @Pattern(regexp = ValidationPatterns.ISBN, message = ValidationPatterns.ISBN_MESSAGE)
        String isbn,


        
        @NotNull(message = "totalCopies is required")
        @Min(value = 1, message = "totalCopies must be at least 1")
        @Max(value = 1000, message = "totalCopies must be at most 1000")
        Integer totalCopies) {
}