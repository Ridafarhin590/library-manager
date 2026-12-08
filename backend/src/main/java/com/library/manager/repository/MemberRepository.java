package com.library.manager.repository;

import com.library.manager.entity.Member;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface MemberRepository extends JpaRepository<Member, Long> {

    Optional<Member> findByIdAndDeletedFalse(Long id);

    Page<Member> findAllByDeletedFalse(Pageable pageable);

    // NEW (gap 1): case-insensitive "contains" search on name, email or phone. Paging and sorting come from the Pageable.
    @Query("""
            select m from Member m
            where m.deleted = false
              and (lower(m.name) like lower(concat('%', :query, '%'))
                   or lower(m.email) like lower(concat('%', :query, '%'))
                   or m.phone like concat('%', :query, '%'))
            """)
    Page<Member> search(@Param("query") String query, Pageable pageable);

    /** Checks all rows, deleted ones too: email stays unique across the whole table (see DESIGN.md). */
    boolean existsByEmail(String email);

    boolean existsByEmailAndIdNot(String email, Long id);

    /**
     * SELECT ... FOR UPDATE on the member row. Two issue requests for the same member run one after the other,
     * so both cannot pass the "max 3 books" check at the same time.
     * Returns deleted members too, so the service can answer "member is deleted" instead of a plain 404.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select m from Member m where m.id = :id")
    Optional<Member> findByIdForUpdate(@Param("id") Long id);
}