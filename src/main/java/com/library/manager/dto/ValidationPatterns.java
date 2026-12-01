package com.library.manager.dto;

/** Regexes shared by several request DTOs, so they are written once. */
public final class ValidationPatterns {

    /** Indian mobile number: 10 digits, starting with 6, 7, 8 or 9. */
    public static final String PHONE = "^[6-9]\\d{9}$";
    public static final String PHONE_MESSAGE = "phone must be a 10 digit mobile number starting with 6-9";

    /** ISBN-10 (last char may be X) or ISBN-13, digits only, no hyphens. */
    public static final String ISBN = "^(\\d{9}[\\dX]|\\d{13})$";
    public static final String ISBN_MESSAGE = "isbn must be 10 or 13 characters without hyphens";

    /** At least one non-space character. Used where a field is optional but must not be blank when sent. */
    public static final String NOT_BLANK_IF_PRESENT = ".*\\S.*";

    private ValidationPatterns() {
    }
}