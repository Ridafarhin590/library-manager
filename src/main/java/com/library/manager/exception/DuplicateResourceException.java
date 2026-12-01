package com.library.manager.exception;

public class DuplicateResourceException extends ApiException {

    public DuplicateResourceException(ErrorCode errorCode, String message) {
        super(errorCode, message);
    }
}