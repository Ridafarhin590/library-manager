package com.library.manager.controller;

import com.library.manager.dto.request.CategoryRequest;
import com.library.manager.dto.response.ApiResponse;
import com.library.manager.dto.response.CategoryResponse;
import com.library.manager.dto.response.PageResponse;
import com.library.manager.service.CategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @PostMapping
    public ResponseEntity<ApiResponse<CategoryResponse>> create(@Valid @RequestBody CategoryRequest request) {
        CategoryResponse created = categoryService.create(request);
        return ResponseEntity.created(LocationHeader.forId(created.id()))
                .body(ApiResponse.ok("Category created successfully", created));
    }

    @GetMapping
    public ApiResponse<PageResponse<CategoryResponse>> getAll(@PageableDefault(size = 20, sort = "name") Pageable pageable) {
        return ApiResponse.ok("Categories fetched successfully", categoryService.getAll(pageable));
    }
}