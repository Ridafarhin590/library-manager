package com.library.manager.repository;

import com.library.manager.entity.Loan;
import com.library.manager.entity.LoanStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface LoanRepository extends JpaRepository<Loan, Long> {

    long countByMember_IdAndStatus(Long memberId, LoanStatus status);

    boolean existsByMember_IdAndBook_IdAndStatus(Long memberId, Long bookId, LoanStatus status);

    /**
     * N+1 FIX. @EntityGraph makes Hibernate JOIN the book into the same SELECT, so building
     * LoanResponse (which reads book.title) needs no extra query per row.
     * Before the fix: 1 query for the page + 1 query per loan. After: 1 query + 1 count query.
     */
    @EntityGraph(attributePaths = "book")
    Page<Loan> findByMember_Id(Long memberId, Pageable pageable);

    @EntityGraph(attributePaths = "book")
    Page<Loan> findByMember_IdAndStatus(Long memberId, LoanStatus status, Pageable pageable);

    @EntityGraph(attributePaths = "book")
    Optional<Loan> findWithBookById(Long id);

    /** Locks the loan row, so the same loan cannot be returned twice by two parallel requests. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select l from Loan l where l.id = :id")
    Optional<Loan> findByIdForUpdate(@Param("id") Long id);
}



