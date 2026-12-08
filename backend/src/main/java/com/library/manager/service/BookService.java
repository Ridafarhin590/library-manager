package com.library.manager.service;

import com.library.manager.dto.request.AssignCategoriesRequest;
import com.library.manager.dto.request.BookRequest;
import com.library.manager.dto.response.BookResponse;
import com.library.manager.dto.response.PageResponse;
import com.library.manager.entity.Book;
import com.library.manager.entity.Category;
import com.library.manager.exception.BusinessRuleException;
import com.library.manager.exception.DuplicateResourceException;
import com.library.manager.exception.ErrorCode;
import com.library.manager.exception.ResourceNotFoundException;
import com.library.manager.mapper.BookMapper;
import com.library.manager.repository.BookRepository;
import com.library.manager.repository.CategoryRepository;
import com.library.manager.util.SortGuard;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BookService {

    private static final Set<String> SORTABLE_FIELDS = Set.of("id", "title", "author", "availableCopies", "createdAt");

    private final BookRepository bookRepository;
    private final CategoryRepository categoryRepository;
    private final BookMapper bookMapper;

    @Transactional
    public BookResponse create(BookRequest request) {
        String isbn = normalizeIsbn(request.isbn());
        if (bookRepository.existsByIsbn(isbn)) {
            throw duplicateIsbn();
        }

        Book book = new Book();
        applyDetails(book, request, isbn);
        book.setTotalCopies(request.totalCopies());
        book.setAvailableCopies(request.totalCopies());

        Book saved = bookRepository.save(book);
        log.info("Book created: bookId={}, copies={}", saved.getId(), saved.getTotalCopies());
        return bookMapper.toResponse(saved);
    }

    /**
     * List all books, or search title/author when a query is given. Both are paged and sorted.
     * CHANGED (gap 3): onlyAvailable=true keeps only books with at least one copy on the shelf.
     */
    public PageResponse<BookResponse> getAll(String query, boolean onlyAvailable, Pageable pageable) {
        SortGuard.requireAllowed(pageable, SORTABLE_FIELDS);
        String text = StringUtils.hasText(query) ? query.trim() : "";
        Page<Book> page;
        if (onlyAvailable) {
            page = bookRepository.searchAvailable(text, pageable);
        } else if (text.isEmpty()) {
            page = bookRepository.findAllByDeletedFalse(pageable);
        } else {
            page = bookRepository.searchByTitleOrAuthor(text, pageable);
        }
        return PageResponse.from(page.map(bookMapper::toResponse));
    }

    public BookResponse getById(Long id) {
        return bookMapper.toResponse(findActiveBook(id));
    }

    /**
     * Full update. If totalCopies changes, availableCopies moves by the same amount, so copies that are
     * out on loan are never "forgotten". totalCopies cannot drop below the number of copies on loan.
     */
    @Transactional
    public BookResponse update(Long id, BookRequest request) {
        Book book = findActiveBook(id);
        String isbn = normalizeIsbn(request.isbn());
        if (bookRepository.existsByIsbnAndIdNot(isbn, id)) {
            throw duplicateIsbn();
        }

        int issued = book.issuedCopies();
        if (request.totalCopies() < issued) {
            throw new BusinessRuleException(ErrorCode.TOTAL_COPIES_BELOW_ISSUED,
                    "Book " + id + " has " + issued + " copies on loan; totalCopies cannot be less than that");
        }

        applyDetails(book, request, isbn);
        book.setTotalCopies(request.totalCopies());
        book.setAvailableCopies(request.totalCopies() - issued);

        log.info("Book updated: bookId={}", id);
        return bookMapper.toResponse(bookRepository.saveAndFlush(book));
    }

    @Transactional
    public void delete(Long id) {
        Book book = findActiveBook(id);
        if (book.issuedCopies() > 0) {
            throw new BusinessRuleException(ErrorCode.BOOK_HAS_ACTIVE_LOANS,
                    "Book " + id + " has " + book.issuedCopies() + " copies on loan and cannot be deleted");
        }
        book.markDeleted();
        log.info("Book soft-deleted: bookId={}", id);
    }

    /** Replaces the book's categories with the given set (PUT semantics). */
    @Transactional
    public BookResponse assignCategories(Long id, AssignCategoriesRequest request) {
        Book book = findActiveBook(id);
        Set<Long> requestedIds = request.categoryIds();
        List<Category> found = categoryRepository.findAllByIdInAndDeletedFalse(requestedIds);
        ensureAllCategoriesFound(requestedIds, found);

        book.replaceCategories(new HashSet<>(found));
        log.info("Book categories replaced: bookId={}, categoryIds={}", id, requestedIds);
        return bookMapper.toResponse(book);
    }

    private Book findActiveBook(Long id) {
        return bookRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book", id));
    }

    private void ensureAllCategoriesFound(Set<Long> requestedIds, List<Category> found) {
        if (found.size() == requestedIds.size()) {
            return;
        }
        Set<Long> foundIds = new HashSet<>();
        found.forEach(category -> foundIds.add(category.getId()));
        Long missingId = requestedIds.stream().filter(categoryId -> !foundIds.contains(categoryId)).findFirst().orElseThrow();
        throw new ResourceNotFoundException("Category", missingId);
    }

    private void applyDetails(Book book, BookRequest request, String isbn) {
        book.setTitle(request.title().trim());
        book.setAuthor(request.author().trim());
        book.setIsbn(isbn);
    }

    private String normalizeIsbn(String isbn) {
        return isbn.trim().toUpperCase(Locale.ROOT);
    }

    private DuplicateResourceException duplicateIsbn() {
        return new DuplicateResourceException(ErrorCode.DUPLICATE_ISBN, "A book with this ISBN already exists");
    }
}