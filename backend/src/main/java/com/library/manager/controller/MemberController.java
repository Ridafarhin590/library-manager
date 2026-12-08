package com.library.manager.controller;

import com.library.manager.dto.request.CreateMemberRequest;
import com.library.manager.dto.request.PatchMemberRequest;
import com.library.manager.dto.request.UpdateMemberRequest;
import com.library.manager.dto.response.ApiResponse;
import com.library.manager.dto.response.LoanResponse;
import com.library.manager.dto.response.MemberResponse;
import com.library.manager.dto.response.PageResponse;
import com.library.manager.entity.LoanStatus;
import com.library.manager.service.LoanService;
import com.library.manager.service.MemberService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;                        // NEW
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

@RestController
@RequestMapping("/api/v1/members")
@RequiredArgsConstructor
public class MemberController {

    private final MemberService memberService;
    private final LoanService loanService;

    @PostMapping
    public ResponseEntity<ApiResponse<MemberResponse>> create(@Valid @RequestBody CreateMemberRequest request) {
        MemberResponse created = memberService.create(request);
        return ResponseEntity.created(LocationHeader.forId(created.id()))
                .body(ApiResponse.ok("Member created successfully", created));
    }

    /**
     * CHANGED (gap 1):
     * GET /api/v1/members?page=0&size=20&sort=name,asc
     * GET /api/v1/members?q=rahul          (name, email or phone contains)
     */
    @GetMapping
    public ApiResponse<PageResponse<MemberResponse>> getAll(
            @RequestParam(required = false) @Size(max = 100, message = "q must be at most 100 characters") String q,
            @PageableDefault(size = 20, sort = "id") Pageable pageable) {
        return ApiResponse.ok("Members fetched successfully", memberService.getAll(q, pageable));
    }

    @GetMapping("/{id}")
    public ApiResponse<MemberResponse> getById(@PathVariable Long id) {
        return ApiResponse.ok("Member fetched successfully", memberService.getById(id));
    }

    @PutMapping("/{id}")
    public ApiResponse<MemberResponse> update(@PathVariable Long id, @Valid @RequestBody UpdateMemberRequest request) {
        return ApiResponse.ok("Member updated successfully", memberService.update(id, request));
    }

    @PatchMapping("/{id}")
    public ApiResponse<MemberResponse> patch(@PathVariable Long id, @Valid @RequestBody PatchMemberRequest request) {
        return ApiResponse.ok("Member updated successfully", memberService.patch(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        memberService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/loans")
    public ApiResponse<PageResponse<LoanResponse>> getLoans(
            @PathVariable Long id,
            @RequestParam(required = false) LoanStatus status,
            @PageableDefault(size = 20, sort = "issueDate", direction = Sort.Direction.DESC) Pageable pageable) {
        return ApiResponse.ok("Member loans fetched successfully", loanService.getMemberLoans(id, status, pageable));
    }
}