package com.library.manager.service;

import com.library.manager.dto.request.CategoryRequest;
import com.library.manager.dto.response.CategoryResponse;
import com.library.manager.dto.response.PageResponse;
import com.library.manager.entity.Category;
import com.library.manager.exception.DuplicateResourceException;
import com.library.manager.exception.ErrorCode;
import com.library.manager.mapper.CategoryMapper;
import com.library.manager.repository.CategoryRepository;
import com.library.manager.util.SortGuard;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CategoryService {

    private static final Set<String> SORTABLE_FIELDS = Set.of("id", "name");

    private final CategoryRepository categoryRepository;
    private final CategoryMapper categoryMapper;

    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        String name = request.name().trim();
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new DuplicateResourceException(ErrorCode.DUPLICATE_CATEGORY, "Category '" + name + "' already exists");
        }
        Category category = new Category();
        category.setName(name);
        Category saved = categoryRepository.save(category);
        log.info("Category created: categoryId={}", saved.getId());
        return categoryMapper.toResponse(saved);
    }
 
    public PageResponse<CategoryResponse> getAll(Pageable pageable) { //All Categories Retrieve
        SortGuard.requireAllowed(pageable, SORTABLE_FIELDS);
        return PageResponse.from(categoryRepository.findAllByDeletedFalse(pageable).map(categoryMapper::toResponse));
    }
}