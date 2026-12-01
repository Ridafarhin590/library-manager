package com.library.manager.controller;

import com.library.manager.dto.request.AssignCategoriesRequest;
import com.library.manager.dto.request.BookRequest;
import com.library.manager.dto.response.BookResponse;
import com.library.manager.dto.response.PageResponse;
import com.library.manager.service.BookService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/books")
@RequiredArgsConstructor
public class BookController {

    private final BookService bookService;

    @PostMapping
    public ResponseEntity<BookResponse> create(@Valid @RequestBody BookRequest request) {
        BookResponse created = bookService.create(request);
        return ResponseEntity.created(LocationHeader.forId(created.id())).body(created);
    }

    /**
     * GET /api/v1/books?page=0&size=20&sort=title,asc
     * GET /api/v1/books?q=tolkien            (search in title or author)
     * Search is a filter on the books collection, so it shares this URL instead of /books/search.
     */
    @GetMapping
    public PageResponse<BookResponse> getAll(
            @RequestParam(required = false) @Size(max = 100, message = "q must be at most 100 characters") String q,
            @PageableDefault(size = 20, sort = "title") Pageable pageable) {
        return bookService.getAll(q, pageable);
    }

    @GetMapping("/{id}")
    public BookResponse getById(@PathVariable Long id) {
        return bookService.getById(id);
    }

    @PutMapping("/{id}")
    public BookResponse update(@PathVariable Long id, @Valid @RequestBody BookRequest request) {
        return bookService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        bookService.delete(id);
        return ResponseEntity.noContent().build();
    }

    /** PUT, because the body is the complete new set of categories for the book (replace, not append). */
    @PutMapping("/{id}/categories")
    public BookResponse assignCategories(@PathVariable Long id, @Valid @RequestBody AssignCategoriesRequest request) {
        return bookService.assignCategories(id, request);
    }
}