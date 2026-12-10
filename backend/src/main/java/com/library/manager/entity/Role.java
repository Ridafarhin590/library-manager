package com.library.manager.entity;

/**
 * What a logged-in staff user may do.
 * ADMIN: everything (create, edit, delete, issue, return).
 * LIBRARIAN: read everything, issue and return books; no create, edit or delete.
 * The rules per URL are in SecurityConfig.
 */
public enum Role {
    ADMIN,
    LIBRARIAN
}