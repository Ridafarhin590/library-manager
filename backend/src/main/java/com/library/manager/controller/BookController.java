package com.library.manager.controller;

import com.library.manager.dto.request.AssignCategoriesRequest;
import com.library.manager.dto.request.BookRequest;
import com.library.manager.dto.response.ApiResponse;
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
    public ResponseEntity<ApiResponse<BookResponse>> create(@Valid @RequestBody BookRequest request) {
        BookResponse created = bookService.create(request);
        return ResponseEntity.created(LocationHeader.forId(created.id()))
                .body(ApiResponse.ok("Book created successfully", created));
    }

    /**
     * CHANGED (gap 3):
     * GET /api/v1/books?page=0&size=20&sort=title,asc
     * GET /api/v1/books?q=tolkien              (search in title or author)
     * GET /api/v1/books?available=true         (only books with a copy on the shelf)
     */
    @GetMapping
    public ApiResponse<PageResponse<BookResponse>> getAll(
            @RequestParam(required = false) @Size(max = 100, message = "q must be at most 100 characters") String q,
            @RequestParam(defaultValue = "false") boolean available,
            @PageableDefault(size = 20, sort = "title") Pageable pageable) {
        return ApiResponse.ok("Books fetched successfully", bookService.getAll(q, available, pageable));
    }

    @GetMapping("/{id}")
    public ApiResponse<BookResponse> getById(@PathVariable Long id) {
        return ApiResponse.ok("Book fetched successfully", bookService.getById(id));
    }

    @PutMapping("/{id}")
    public ApiResponse<BookResponse> update(@PathVariable Long id, @Valid @RequestBody BookRequest request) {
        return ApiResponse.ok("Book updated successfully", bookService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        bookService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/categories")
    public ApiResponse<BookResponse> assignCategories(@PathVariable Long id,
                                                      @Valid @RequestBody AssignCategoriesRequest request) {
        return ApiResponse.ok("Categories assigned successfully", bookService.assignCategories(id, request));
    }
}