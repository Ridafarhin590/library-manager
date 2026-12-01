package com.library.manager.dto.request;

import com.library.manager.dto.ValidationPatterns;
import com.library.manager.entity.MemberStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** PUT body: the full member. Every field is required because PUT replaces the whole resource. */
public record UpdateMemberRequest(

        @NotBlank(message = "name is required")
        @Size(min = 2, max = 100, message = "name must be 2 to 100 characters")
        String name,

        @NotBlank(message = "email is required")
        @Email(message = "email must be a valid email address")
        @Size(max = 150, message = "email must be at most 150 characters")
        String email,

        @NotBlank(message = "phone is required")
        @Pattern(regexp = ValidationPatterns.PHONE, message = ValidationPatterns.PHONE_MESSAGE)
        String phone,

        @NotNull(message = "status is required")
        MemberStatus status) {
}