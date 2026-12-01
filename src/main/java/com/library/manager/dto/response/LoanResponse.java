package com.library.manager.dto.response;

import com.library.manager.entity.LoanStatus;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Flat on purpose: only the book fields a client needs, not the whole Book (keeps responses small). */
public record LoanResponse(
        Long id,
        Long memberId,
        Long bookId,
        String bookTitle,
        String bookIsbn,
        LocalDate issueDate,
        LocalDate dueDate,
        LocalDate returnDate,
        BigDecimal fineAmount,
        LoanStatus status) {
}