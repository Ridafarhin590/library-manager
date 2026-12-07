package com.library.manager.config;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import java.math.BigDecimal;

/**
 * Loan rules from the brief, kept in configuration instead of magic numbers in code.
 * Bound from library.loan.* in application.yml.
 */
@Validated
@ConfigurationProperties(prefix = "library.loan")
public record LoanProperties(
        @Min(1) int maxActiveLoans,
        @Min(1) int loanPeriodDays,
        @NotNull @DecimalMin("0.00") BigDecimal finePerDay) {
}

