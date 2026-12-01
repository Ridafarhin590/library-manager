package com.library.manager.exception;

/**
 * Thrown by services when a business rule from the brief is broken
 * (loan limit, no copies, inactive member, ...). Always a 409.
 */
public class BusinessRuleException extends ApiException {

    public BusinessRuleException(ErrorCode errorCode, String message) {
        super(errorCode, message);
    }
}