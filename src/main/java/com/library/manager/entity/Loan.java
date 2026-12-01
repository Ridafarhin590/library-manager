package com.library.manager.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "loans")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Loan extends BaseEntity {

    /** ManyToOne side of Member -> Loans. LAZY (JPA default for ManyToOne is EAGER, so this matters). */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    /** Loan -> Book, LAZY. Reading book fields for many loans is where the N+1 problem appears. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;

    @Column(name = "issue_date", nullable = false)
    private LocalDate issueDate;

    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;

    @Column(name = "return_date")
    private LocalDate returnDate;

    @Column(name = "fine_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal fineAmount = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)   // plain VARCHAR on every database (H2 would otherwise pick its ENUM type)
    @Column(nullable = false, length = 20)
    private LoanStatus status;

    public static Loan issue(Member member, Book book, LocalDate issueDate, LocalDate dueDate) {
        Loan loan = new Loan();
        loan.member = member;
        loan.book = book;
        loan.issueDate = issueDate;
        loan.dueDate = dueDate;
        loan.status = LoanStatus.ISSUED;
        return loan;
    }

    public void markReturned(LocalDate returnDate, BigDecimal fineAmount) {
        this.returnDate = returnDate;
        this.fineAmount = fineAmount;
        this.status = LoanStatus.RETURNED;
    }

    public boolean isReturned() {
        return status == LoanStatus.RETURNED;
    }
}