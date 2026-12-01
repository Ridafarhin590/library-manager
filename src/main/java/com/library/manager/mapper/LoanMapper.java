package com.library.manager.mapper;

import com.library.manager.dto.response.LoanResponse;
import com.library.manager.entity.Book;
import com.library.manager.entity.Loan;
import org.springframework.stereotype.Component;

@Component
public class LoanMapper {

    public LoanResponse toResponse(Loan loan) {
        Book book = loan.getBook();
        return new LoanResponse(
                loan.getId(),
                loan.getMember().getId(),
                book.getId(),
                book.getTitle(),
                book.getIsbn(),
                loan.getIssueDate(),
                loan.getDueDate(),
                loan.getReturnDate(),
                loan.getFineAmount(),
                loan.getStatus());
    }
}