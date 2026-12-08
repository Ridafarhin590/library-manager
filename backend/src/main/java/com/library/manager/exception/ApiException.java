package com.library.manager.exception;

import lombok.Getter;

/**
 * Base of all custom exceptions. The ErrorCode decides the HTTP status,
 * so GlobalExceptionHandler needs only one method for all of them.
 */
@Getter
public abstract class ApiException extends RuntimeException {

    private final ErrorCode errorCode;

    protected ApiException(ErrorCode errorCode, String message) {
        super(message);
        this.errorCode = errorCode;
    }
}