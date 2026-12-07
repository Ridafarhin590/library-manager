package com.library.manager.dto.response;

import com.library.manager.entity.MemberStatus;

import java.time.Instant;

public record MemberResponse(
        Long id,
        String name,
        String email,
        String phone,
        MemberStatus status,
        Instant createdAt,
        Instant updatedAt) {
}
