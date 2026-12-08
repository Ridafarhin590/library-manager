package com.library.manager.service;

import com.library.manager.dto.request.CreateMemberRequest;
import com.library.manager.dto.request.PatchMemberRequest;
import com.library.manager.dto.request.UpdateMemberRequest;
import com.library.manager.dto.response.MemberResponse;
import com.library.manager.dto.response.PageResponse;
import com.library.manager.entity.LoanStatus;                       // NEW
import com.library.manager.entity.Member;
import com.library.manager.exception.BusinessRuleException;         // NEW
import com.library.manager.exception.DuplicateResourceException;
import com.library.manager.exception.ErrorCode;
import com.library.manager.exception.ResourceNotFoundException;
import com.library.manager.mapper.MemberMapper;
import com.library.manager.repository.LoanRepository;               // NEW
import com.library.manager.repository.MemberRepository;
import com.library.manager.util.SortGuard;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;                       // NEW
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;                       // NEW

import java.util.Locale;
import java.util.Set;

/**
 * Logs carry ids only, never email or phone (personal data).
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MemberService {

    private static final Set<String> SORTABLE_FIELDS = Set.of("id", "name", "createdAt");

    private final MemberRepository memberRepository;
    private final LoanRepository loanRepository;                    // NEW (gap 2)
    private final MemberMapper memberMapper;

    @Transactional
    public MemberResponse create(CreateMemberRequest request) {
        String email = normalizeEmail(request.email());
        ensureEmailFree(email);

        Member member = new Member();
        member.setName(request.name().trim());
        member.setEmail(email);
        member.setPhone(request.phone());

        Member saved = memberRepository.save(member);
        log.info("Member created: memberId={}", saved.getId());
        return memberMapper.toResponse(saved);
    }

    // CHANGED (gap 1): every member, or only those whose name, email or phone contains the query.
    public PageResponse<MemberResponse> getAll(String query, Pageable pageable) {
        SortGuard.requireAllowed(pageable, SORTABLE_FIELDS);
        Page<Member> page = StringUtils.hasText(query)
                ? memberRepository.search(query.trim(), pageable)
                : memberRepository.findAllByDeletedFalse(pageable);
        return PageResponse.from(page.map(memberMapper::toResponse));
    }

    public MemberResponse getById(Long id) {
        return memberMapper.toResponse(findActiveMember(id));
    }

    @Transactional  //update
    public MemberResponse update(Long id, UpdateMemberRequest request) {
        Member member = findActiveMember(id);
        String email = normalizeEmail(request.email());
        ensureEmailFreeForOtherMembers(email, id);

        member.setName(request.name().trim());
        member.setEmail(email);
        member.setPhone(request.phone());
        member.setStatus(request.status());

        log.info("Member updated (full): memberId={}", id);
        return memberMapper.toResponse(memberRepository.saveAndFlush(member));
    }

    @Transactional  //partial update
    public MemberResponse patch(Long id, PatchMemberRequest request) {
        Member member = findActiveMember(id);

        if (request.name() != null) {
            member.setName(request.name().trim());
        }
        if (request.email() != null) {
            String email = normalizeEmail(request.email());
            ensureEmailFreeForOtherMembers(email, id);
            member.setEmail(email);
        }
        if (request.phone() != null) {
            member.setPhone(request.phone());
        }
        if (request.status() != null) {
            member.setStatus(request.status());
        }

        log.info("Member updated (partial): memberId={}", id);
        return memberMapper.toResponse(memberRepository.saveAndFlush(member));
    }

    /**
     * Soft delete: the row stays (loan history keeps its member), only is_deleted becomes true.
     * CHANGED (gap 2): a member who still holds books cannot be deleted (409 MEMBER_HAS_ACTIVE_LOANS).
     */
    @Transactional
    public void delete(Long id) {
        Member member = findActiveMember(id);
        long activeLoans = loanRepository.countByMember_IdAndStatus(id, LoanStatus.ISSUED);
        if (activeLoans > 0) {
            throw new BusinessRuleException(ErrorCode.MEMBER_HAS_ACTIVE_LOANS,
                    "Member " + id + " still holds " + activeLoans + " book(s) and cannot be deleted");
        }
        member.markDeleted();
        log.info("Member soft-deleted: memberId={}", id);
    }

    private Member findActiveMember(Long id) {
        return memberRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Member", id));
    }

    private void ensureEmailFree(String email) {
        if (memberRepository.existsByEmail(email)) {
            throw duplicateEmail();
        }
    }

    private void ensureEmailFreeForOtherMembers(String email, Long memberId) { //ensure email not exits in other member
        if (memberRepository.existsByEmailAndIdNot(email, memberId)) {
            throw duplicateEmail();
        }
    }

    private DuplicateResourceException duplicateEmail() {
        return new DuplicateResourceException(ErrorCode.DUPLICATE_EMAIL, "A member with this email already exists");
    }

    /** "Ravi@Mail.com " and "ravi@mail.com" are the same person, so emails are compared in one form. */
    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}