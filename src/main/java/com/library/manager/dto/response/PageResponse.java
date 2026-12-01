package com.library.manager.dto.response;

import org.springframework.data.domain.Page;

import java.util.List;

/**
 * Stable paging envelope. Returning Spring's Page directly leaks internal fields
 * (pageable, sort objects) and Spring itself warns that its JSON shape is not stable.
 */
public record PageResponse<T>(
        List<T> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean last) {

    public static <T> PageResponse<T> from(Page<T> page) {
        return new PageResponse<>(
                page.getContent(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.isLast());
    }
}