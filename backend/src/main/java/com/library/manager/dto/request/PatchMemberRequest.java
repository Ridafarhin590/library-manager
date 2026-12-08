package com.library.manager.dto.request;

import com.library.manager.dto.ValidationPatterns;
import com.library.manager.entity.MemberStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * PATCH body: only the fields that should change. A null field means "leave as it is".
 * The constraints below skip null values, so they only check fields that were sent.
 */
public record PatchMemberRequest(

        @Size(min = 2, max = 100, message = "name must be 2 to 100 characters")
        @Pattern(regexp = ValidationPatterns.NOT_BLANK_IF_PRESENT, message = "name must not be blank")
        String name,

        @Email(message = "email must be a valid email address")
        @Size(max = 150, message = "email must be at most 150 characters")
        @Pattern(regexp = ValidationPatterns.NOT_BLANK_IF_PRESENT, message = "email must not be blank")
        String email,

        @Pattern(regexp = ValidationPatterns.PHONE, message = ValidationPatterns.PHONE_MESSAGE)
        String phone,

        MemberStatus status) {
}