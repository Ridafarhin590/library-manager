package com.library.manager.mapper;

import com.library.manager.dto.response.BookResponse;
import com.library.manager.dto.response.CategoryResponse;
import com.library.manager.entity.Book;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Comparator;
import java.util.List;

@Component
@RequiredArgsConstructor
public class BookMapper {

    private final CategoryMapper categoryMapper;

    /** Must be called inside a transaction: it reads the LAZY categories (batched, see Book.categories). */
    public BookResponse toResponse(Book book) {
        List<CategoryResponse> categories = book.getCategories().
        stream()
                .map(categoryMapper::toResponse)
                .sorted(Comparator.comparing(CategoryResponse::name))
                .toList();
        return new BookResponse(
                book.getId(),
                book.getTitle(),
                book.getAuthor(),
                book.getIsbn(),
                book.getTotalCopies(),
                book.getAvailableCopies(),
                categories,
                book.getCreatedAt(),
                book.getUpdatedAt());
    }
}