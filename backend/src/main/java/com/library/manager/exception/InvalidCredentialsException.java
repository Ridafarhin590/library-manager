package com.library.manager.exception;

/**
 * Wrong username, wrong password, or a disabled account at login. Always 401 BAD_CREDENTIALS.
 * One message for all three cases, so nobody can find out which usernames exist.
 */
public class InvalidCredentialsException extends ApiException {

    public InvalidCredentialsException() {
        super(ErrorCode.BAD_CREDENTIALS, "Wrong username or password");
    }
}