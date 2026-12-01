package com.library.manager.mapper;

import com.library.manager.dto.response.CategoryResponse;
import com.library.manager.entity.Category;
import org.springframework.stereotype.Component;

@Component
public class CategoryMapper {

    public CategoryResponse toResponse(Category category) {
        return new CategoryResponse(category.getId(), category.getName());
    }
}