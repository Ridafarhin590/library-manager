package com.library.manager.repository;

import com.library.manager.entity.Category;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    boolean existsByNameIgnoreCase(String name);

    Page<Category> findAllByDeletedFalse(Pageable pageable);

    /** One query for all ids, instead of findById in a loop. */
    List<Category> findAllByIdInAndDeletedFalse(Collection<Long> ids);                       
    
}






