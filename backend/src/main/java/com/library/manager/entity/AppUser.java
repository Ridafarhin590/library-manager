package com.library.manager.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/**
 * A staff account that can log in to the admin panel (table "users", see V4__create_users.sql).
 * Called AppUser, not User, because Spring Security already has a class named User.
 * id, createdAt, updatedAt, createdBy, updatedBy and deleted come from BaseEntity.
 */
@Getter
@Setter
@Entity
@Table(name = "users")
public class AppUser extends BaseEntity {

    @Column(nullable = false, unique = true, length = 50)
    private String username;

    /** BCrypt hash of the password. The plain password is never stored or logged. */
    @Column(name = "password_hash", nullable = false, length = 100)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Role role;

    /** false = this account cannot log in, without deleting it. */
    @Column(nullable = false)
    private boolean enabled = true;
}