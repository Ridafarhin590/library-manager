package com.library.manager.dto.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.util.Set;

public record AssignCategoriesRequest(

        @NotEmpty(message = "categoryIds must contain at least one id")
        @Size(max = 20, message = "a book can have at most 20 categories")
        Set<@NotNull @Positive Long> categoryIds) {
}