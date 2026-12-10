package com.library.manager.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

/**
 * Every error the API can return. Clients switch on "code"; "message" is for humans.
 */
@Getter
public enum ErrorCode {

    // 400
    VALIDATION_FAILED(HttpStatus.BAD_REQUEST),
    MALFORMED_REQUEST(HttpStatus.BAD_REQUEST),
    INVALID_SORT_FIELD(HttpStatus.BAD_REQUEST),

    // 401: not logged in, wrong password, or a bad / expired token
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED),
    BAD_CREDENTIALS(HttpStatus.UNAUTHORIZED),
    TOKEN_EXPIRED(HttpStatus.UNAUTHORIZED),

    // 403: logged in, but this role may not do this
    FORBIDDEN(HttpStatus.FORBIDDEN),

    // 404
    RESOURCE_NOT_FOUND(HttpStatus.NOT_FOUND),

    // 405
    METHOD_NOT_ALLOWED(HttpStatus.METHOD_NOT_ALLOWED),

    // 409: uniqueness
    DUPLICATE_EMAIL(HttpStatus.CONFLICT),
    DUPLICATE_ISBN(HttpStatus.CONFLICT),
    DUPLICATE_CATEGORY(HttpStatus.CONFLICT),
    DATA_CONFLICT(HttpStatus.CONFLICT),
    CONCURRENT_UPDATE(HttpStatus.CONFLICT),

    // 409: business rules
    LOAN_LIMIT_REACHED(HttpStatus.CONFLICT),
    NO_COPIES_AVAILABLE(HttpStatus.CONFLICT),
    MEMBER_NOT_ELIGIBLE(HttpStatus.CONFLICT),
    BOOK_ALREADY_BORROWED(HttpStatus.CONFLICT),
    LOAN_ALREADY_RETURNED(HttpStatus.CONFLICT),
    MEMBER_HAS_ACTIVE_LOANS(HttpStatus.CONFLICT),
    BOOK_HAS_ACTIVE_LOANS(HttpStatus.CONFLICT),
    TOTAL_COPIES_BELOW_ISSUED(HttpStatus.CONFLICT),

    // 500
    INTERNAL_ERROR(HttpStatus.INTERNAL_SERVER_ERROR);

    private final HttpStatus status;

    ErrorCode(HttpStatus status) {
        this.status = status;
    }
}