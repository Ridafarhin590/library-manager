package com.library.manager.security;

import com.library.manager.exception.ErrorCode;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * Called by Spring Security when a protected URL is called without a valid login.
 * No token, a bad token or an expired token -> 401 JSON with the matching code.
 */
@Component
@RequiredArgsConstructor
public class RestAuthenticationEntryPoint implements AuthenticationEntryPoint {

    private final SecurityErrorWriter writer;

    @Override
    public void commence(HttpServletRequest request, HttpServletResponse response, AuthenticationException ex)
            throws IOException {
        Object problem = request.getAttribute(JwtAuthenticationFilter.TOKEN_PROBLEM);
        if ("expired".equals(problem)) {
            writer.write(request, response, ErrorCode.TOKEN_EXPIRED, "Your session has expired, please log in again");
        } else if ("invalid".equals(problem)) {
            writer.write(request, response, ErrorCode.UNAUTHORIZED, "The login token is not valid, please log in again");
        } else {
            writer.write(request, response, ErrorCode.UNAUTHORIZED, "Please log in to use this API");
        }
    }
}