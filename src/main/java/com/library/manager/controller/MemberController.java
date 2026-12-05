package com.library.manager.controller;

import com.library.manager.dto.request.CreateMemberRequest;
import com.library.manager.dto.request.PatchMemberRequest;
import com.library.manager.dto.request.UpdateMemberRequest;
import com.library.manager.dto.response.LoanResponse;
import com.library.manager.dto.response.MemberResponse;
import com.library.manager.dto.response.PageResponse;
import com.library.manager.entity.LoanStatus;
import com.library.manager.service.LoanService;
import com.library.manager.service.MemberService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Controllers only translate HTTP to service calls: no rules, no repositories, no entities.
 */
@RestController
@RequestMapping("/api/v1/members")
@RequiredArgsConstructor
public class MemberController {

    private final MemberService memberService; //member related operations
    private final LoanService loanService;  //member loan history

    @PostMapping //create member
    public ResponseEntity<MemberResponse> create(@Valid @RequestBody CreateMemberRequest request) {
        MemberResponse created = memberService.create(request);
        return ResponseEntity.created(LocationHeader.forId(created.id())).body(created);
    }

    @GetMapping  //Get all member
    public PageResponse<MemberResponse> getAll(@PageableDefault(size = 20, sort = "id") Pageable pageable) {
        return memberService.getAll(pageable);
    }

    @GetMapping("/{id}")  //Get member by id
    public MemberResponse getById(@PathVariable Long id) {
        return memberService.getById(id);
    }

    @PutMapping("/{id}")  //Update member using put
    public MemberResponse update(@PathVariable Long id, @Valid @RequestBody UpdateMemberRequest request) {
        return memberService.update(id, request);
    }

    @PatchMapping("/{id}")  //Partial update using patch
    public MemberResponse patch(@PathVariable Long id, @Valid @RequestBody PatchMemberRequest request) {
        return memberService.patch(id, request);
    }

    @DeleteMapping("/{id}")  //delete member
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        memberService.delete(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * GET /api/v1/members/7/loans?status=ISSUED  -> books the member holds now
     * GET /api/v1/members/7/loans                 -> full loan history
     */
    @GetMapping("/{id}/loans")  //get member loan history
    public PageResponse<LoanResponse> getLoans(
            @PathVariable Long id,
            @RequestParam(required = false) LoanStatus status,
            @PageableDefault(size = 20, sort = "issueDate", direction = Sort.Direction.DESC) Pageable pageable) {
        return loanService.getMemberLoans(id, status, pageable);
    }
}
