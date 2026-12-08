package com.library.manager.repository;

import com.library.manager.entity.Loan;
import com.library.manager.entity.LoanStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface LoanRepository extends JpaRepository<Loan, Long> {

    /** Rule 1: how many books the member holds now (max 3). */
    long countByMember_IdAndStatus(Long memberId, LoanStatus status);

    /** Rule 4: the same member can't borrow the same book twice at the same time. */
    boolean existsByMember_IdAndBook_IdAndStatus(Long memberId, Long bookId, LoanStatus status);

    /**
     * N+1 FIX with JOIN FETCH: loans and their books in ONE query.
     * Before: 1 query for the loans + 1 query per loan for its book (N+1).
     * countQuery is needed because Page runs a COUNT query, and COUNT can't use "fetch".
     */

    //loan entity and book relationship
    @Query(value = "select l from Loan l join fetch l.book where l.member.id = :memberId",
           countQuery = "select count(l) from Loan l where l.member.id = :memberId")
    Page<Loan> findByMember_Id(@Param("memberId") Long memberId, Pageable pageable);

    //JOIN FETCH – Member loans by status
    /** Books a member holds now (status = ISSUED) or has returned, with the book in the same query. */
    @Query(value = "select l from Loan l join fetch l.book where l.member.id = :memberId and l.status = :status",
           countQuery = "select count(l) from Loan l where l.member.id = :memberId and l.status = :status")
    Page<Loan> findByMember_IdAndStatus(@Param("memberId") Long memberId,
                                        @Param("status") LoanStatus status,
                                        Pageable pageable);
  
    //JOIN FETCH – Single loan by ID
    /** One loan with its book in a single query (GET /loans/{id}). */
    @Query("select l from Loan l join fetch l.book where l.id = :id")
    Optional<Loan> findWithBookById(@Param("id") Long id);

    //Pessimistic locking
    /** Locks the loan row, so two returns of the same loan can't run at the same time (rule 7). */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select l from Loan l where l.id = :id")
    Optional<Loan> findByIdForUpdate(@Param("id") Long id);
}