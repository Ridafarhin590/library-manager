package com.library.manager.exception;

/** A request that is well-formed JSON but asks for something we do not allow (for example an unknown sort field). */
public class InvalidRequestException extends ApiException {

    public InvalidRequestException(ErrorCode errorCode, String message) {
        super(errorCode, message);
    }
}