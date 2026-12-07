package com.library.manager.controller;

import com.library.manager.dto.request.IssueBookRequest;
import com.library.manager.dto.response.ApiResponse;
import com.library.manager.dto.response.LoanResponse;
import com.library.manager.service.LoanService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/loans")
@RequiredArgsConstructor
public class LoanController {

    private final LoanService loanService;

    @PostMapping
    public ResponseEntity<ApiResponse<LoanResponse>> issue(@Valid @RequestBody IssueBookRequest request) {
        LoanResponse loan = loanService.issueBook(request);
        return ResponseEntity.created(LocationHeader.forId(loan.id()))
                .body(ApiResponse.ok("Book issued successfully", loan));
    }

    @PostMapping("/{id}/return")
    public ApiResponse<LoanResponse> returnBook(@PathVariable Long id) {
        return ApiResponse.ok("Book returned successfully", loanService.returnBook(id));
    }

    @GetMapping("/{id}")
    public ApiResponse<LoanResponse> getById(@PathVariable Long id) {
        return ApiResponse.ok("Loan fetched successfully", loanService.getById(id));
    }
}