package com.library.manager.service;

import com.library.manager.config.LoanProperties;
import com.library.manager.dto.request.IssueBookRequest;
import com.library.manager.dto.response.LoanResponse;
import com.library.manager.dto.response.PageResponse;
import com.library.manager.entity.Book;
import com.library.manager.entity.Loan;
import com.library.manager.entity.LoanStatus;
import com.library.manager.entity.Member;
import com.library.manager.exception.BusinessRuleException;
import com.library.manager.exception.ErrorCode;
import com.library.manager.exception.ResourceNotFoundException;
import com.library.manager.mapper.LoanMapper;
import com.library.manager.repository.BookRepository;
import com.library.manager.repository.LoanRepository;
import com.library.manager.repository.MemberRepository;
import com.library.manager.util.SortGuard;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.util.Set;

/**
 * Issue and return: the heart of the project. Every business rule of the brief is checked here.
 *
 * Both write methods are @Transactional: if any step throws (a rule check, the copy update, the loan insert),
 * Spring rolls back the whole transaction and nothing is saved (rule 7).
 *
 * Concurrency: rows are locked in a fixed order (member, then book; or loan, then book), so two requests
 * cannot both take the last copy or push a member past the limit, and the fixed order avoids deadlocks.
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class LoanService {

    private static final Set<String> SORTABLE_FIELDS = Set.of("id", "issueDate", "dueDate", "returnDate");

    private final LoanRepository loanRepository;
    private final MemberRepository memberRepository;
    private final BookRepository bookRepository;
    private final FineCalculator fineCalculator;
    private final LoanProperties loanProperties;
    private final LoanMapper loanMapper;
    private final Clock clock;

    @Transactional
    public LoanResponse issueBook(IssueBookRequest request) {
        Member member = memberRepository.findByIdForUpdate(request.memberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member", request.memberId()));
        ensureMemberCanBorrow(member);                       // rule 3

        Book book = bookRepository.findByIdForUpdate(request.bookId())
                .filter(found -> !found.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Book", request.bookId()));

        ensureNotAlreadyBorrowed(member, book);              // rule 4
        ensureBelowLoanLimit(member);      
        
        // rule 1
        ensureCopyAvailable(book);                           // rule 2

        book.decrementAvailableCopies();                     // rule 6
        LocalDate today = LocalDate.now(clock);
        Loan loan = Loan.issue(member, book, today, today.plusDays(loanProperties.loanPeriodDays()));
        Loan saved = loanRepository.save(loan);

        log.info("Book issued: loanId={}, memberId={}, bookId={}, dueDate={}",
                saved.getId(), member.getId(), book.getId(), saved.getDueDate());
        return loanMapper.toResponse(saved);
    }

    @Transactional
    public LoanResponse returnBook(Long loanId) {
        Loan loan = loanRepository.findByIdForUpdate(loanId)
                .orElseThrow(() -> new ResourceNotFoundException("Loan", loanId));
        if (loan.isReturned()) {
            throw new BusinessRuleException(ErrorCode.LOAN_ALREADY_RETURNED,
                    "Loan " + loanId + " was already returned on " + loan.getReturnDate());
        }

        // getBook().getId() reads the id from the LAZY proxy, no query; the book row is then locked and loaded.
        Book book = bookRepository.findByIdForUpdate(loan.getBook().getId())
                .orElseThrow(() -> new IllegalStateException("Loan " + loanId + " points to a missing book"));

        LocalDate today = LocalDate.now(clock);
        BigDecimal fine = fineCalculator.calculate(loan.getDueDate(), today);   // rule 5
        loan.markReturned(today, fine);
        book.incrementAvailableCopies();                                        // rule 6

        if (fine.signum() > 0) {
            log.info("Book returned late: loanId={}, bookId={}, fine={}", loanId, book.getId(), fine);
        } else {
            log.info("Book returned: loanId={}, bookId={}", loanId, book.getId());
        }
        return loanMapper.toResponse(loan);
    }

    public LoanResponse getById(Long loanId) {
        return loanRepository.findWithBookById(loanId)
                .map(loanMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Loan", loanId));
    }

    /**
     * Loans of one member. status=ISSUED gives the books they hold now; no status gives the full history.
     * History of a soft-deleted member stays readable on purpose.
     */
    public PageResponse<LoanResponse> getMemberLoans(Long memberId, LoanStatus status, Pageable pageable) {
        SortGuard.requireAllowed(pageable, SORTABLE_FIELDS);
        if (!memberRepository.existsById(memberId)) {
            throw new ResourceNotFoundException("Member", memberId);
        }
        Page<Loan> loans = status == null
                ? loanRepository.findByMember_Id(memberId, pageable)
                : loanRepository.findByMember_IdAndStatus(memberId, status, pageable);
        return PageResponse.from(loans.map(loanMapper::toResponse));
    }

    private void ensureMemberCanBorrow(Member member) {
        if (member.isDeleted() || !member.isActive()) {
            throw new BusinessRuleException(ErrorCode.MEMBER_NOT_ELIGIBLE,
                    "Member " + member.getId() + " is deleted or inactive and cannot borrow books");
        }
    }

    private void ensureNotAlreadyBorrowed(Member member, Book book) {
        if (loanRepository.existsByMember_IdAndBook_IdAndStatus(member.getId(), book.getId(), LoanStatus.ISSUED)) {
            throw new BusinessRuleException(ErrorCode.BOOK_ALREADY_BORROWED,
                    "Member " + member.getId() + " already has book " + book.getId() + " on loan");
        }
    }

    private void ensureBelowLoanLimit(Member member) {
        long activeLoans = loanRepository.countByMember_IdAndStatus(member.getId(), LoanStatus.ISSUED);
        if (activeLoans >= loanProperties.maxActiveLoans()) {
            throw new BusinessRuleException(ErrorCode.LOAN_LIMIT_REACHED,
                    "Member " + member.getId() + " already holds " + activeLoans
                            + " books (limit " + loanProperties.maxActiveLoans() + ")");
        }
    }

    private void ensureCopyAvailable(Book book) {
        if (book.getAvailableCopies() <= 0) {
            throw new BusinessRuleException(ErrorCode.NO_COPIES_AVAILABLE,
                    "No copies of book " + book.getId() + " are available right now");
        }
    }
}