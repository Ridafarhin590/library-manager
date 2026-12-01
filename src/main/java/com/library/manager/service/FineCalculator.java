package com.library.manager.service;

import com.library.manager.config.LoanProperties;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

/**
 * Rule 5: Rs 5 (library.loan.fine-per-day) for every day after the due date. Returning on the due date is free.
 */
@Component
@RequiredArgsConstructor
public class FineCalculator {

    private final LoanProperties loanProperties;

    public BigDecimal calculate(LocalDate dueDate, LocalDate returnDate) {
        long daysLate = ChronoUnit.DAYS.between(dueDate, returnDate);
        if (daysLate <= 0) {
            return BigDecimal.ZERO;
        }
        return loanProperties.finePerDay().multiply(BigDecimal.valueOf(daysLate));
    }
}