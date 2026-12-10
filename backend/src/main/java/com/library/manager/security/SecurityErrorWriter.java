package com.library.manager.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.library.manager.exception.ErrorCode;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.Clock;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * 401 and 403 are decided by Spring Security before any controller runs, so GlobalExceptionHandler
 * never sees them. This writes the same error JSON shape the rest of the API uses (ApiError).
 */
@Component
@RequiredArgsConstructor
public class SecurityErrorWriter {

    private final ObjectMapper objectMapper;
    private final Clock clock;

    public void write(HttpServletRequest request, HttpServletResponse response, ErrorCode code, String message)
            throws IOException {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("timestamp", clock.instant().toString());
        body.put("status", code.getStatus().value());
        body.put("error", code.getStatus().getReasonPhrase());
        body.put("code", code.name());
        body.put("message", message);
        body.put("path", request.getRequestURI());
        body.put("fieldErrors", List.of());
        response.setStatus(code.getStatus().value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        objectMapper.writeValue(response.getOutputStream(), body);
    }
}