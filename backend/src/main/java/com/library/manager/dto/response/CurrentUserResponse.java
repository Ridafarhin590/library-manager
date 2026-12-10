package com.library.manager.dto.response;

/** data of GET /api/v1/auth/me: who the sent token belongs to. */
public record CurrentUserResponse(String username, String role) {
}