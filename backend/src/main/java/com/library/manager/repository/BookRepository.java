package com.library.manager.repository;

import com.library.manager.entity.Book;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface BookRepository extends JpaRepository<Book, Long> {

    Optional<Book> findByIdAndDeletedFalse(Long id);

    Page<Book> findAllByDeletedFalse(Pageable pageable);

    /** Case-insensitive "contains" search on title OR author. Sorting and paging come from the Pageable. */
    @Query("""
            select b from Book b
            where b.deleted = false
              and (lower(b.title) like lower(concat('%', :query, '%'))
                   or lower(b.author) like lower(concat('%', :query, '%')))
            """)
    Page<Book> searchByTitleOrAuthor(@Param("query") String query, Pageable pageable);

    // NEW (gap 3): only books with at least one copy on the shelf (available=true). An empty query ('') matches every title.
    @Query("""
            select b from Book b
            where b.deleted = false
              and b.availableCopies > 0
              and (:query = ''
                   or lower(b.title) like lower(concat('%', :query, '%'))
                   or lower(b.author) like lower(concat('%', :query, '%')))
            """)
    Page<Book> searchAvailable(@Param("query") String query, Pageable pageable);

    boolean existsByIsbn(String isbn);

    boolean existsByIsbnAndIdNot(String isbn, Long id);

    /**
     * SELECT ... FOR UPDATE on the book row, so two members cannot take the last copy at the same moment.
     * No deleted filter: a return must always work. The issue flow checks isDeleted() in the service.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from Book b where b.id = :id")
    Optional<Book> findByIdForUpdate(@Param("id") Long id);
}