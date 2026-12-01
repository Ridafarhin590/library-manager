package com.library.manager.exception;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.Instant;
import java.util.List;

/**
 * The one error format of the whole API.
 *
 * {
 *   "timestamp": "2026-12-01T08:30:00Z",
 *   "status": 409,
 *   "error": "Conflict",
 *   "code": "LOAN_LIMIT_REACHED",
 *   "message": "Member 7 already holds 3 books (limit 3)",
 *   "path": "/api/v1/loans",
 *   "fieldErrors": [ { "field": "email", "message": "must be a well-formed email address" } ]
 * }
 */
@JsonInclude(JsonInclude.Include.NON_EMPTY)
public record ApiError(
        Instant timestamp,
        int status,
        String error,
        String code,
        String message,
        String path,
        List<FieldViolation> fieldErrors) {

    public record FieldViolation(String field, String message) {
    }
}