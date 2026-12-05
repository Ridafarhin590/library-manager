package com.library.manager.controller;

import com.library.manager.dto.request.IssueBookRequest;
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

/**
 * A loan is a resource of its own: issuing a book creates one, returning a book closes it.
 *
 * POST /api/v1/loans               {memberId, bookId}  -> 201 + Location: /api/v1/loans/{id}
 * POST /api/v1/loans/{id}/return                       -> 200 with the closed loan (and its fine)
 * GET  /api/v1/loans/{id}                              -> 200
 *
 * Return is a POST action, not a PUT/PATCH: the client does not send new field values,
 * it asks the server to run a process (date, fine, copy count). Calling it twice gives 409, so it is not idempotent.
 */
@RestController
@RequestMapping("/api/v1/loans")
@RequiredArgsConstructor

public class LoanController {

    private final LoanService loanService;

    @PostMapping  //issue a book
    public ResponseEntity<LoanResponse> issue(@Valid @RequestBody IssueBookRequest request) {
        LoanResponse loan = loanService.issueBook(request);
        return ResponseEntity.created(LocationHeader.forId(loan.id())).body(loan);
    }

    @PostMapping("/{id}/return")  //return a book
    public LoanResponse returnBook(@PathVariable Long id) {
        return loanService.returnBook(id);
    }

    @GetMapping("/{id}")  //get loan by id
    public LoanResponse getById(@PathVariable Long id) {
        return loanService.getById(id);
    }
}