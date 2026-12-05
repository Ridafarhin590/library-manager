package com.library.manager.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "books")
@Getter
@Setter


@NoArgsConstructor
public class Book extends BaseEntity {

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, length = 150)
    private String author;

    @Column(nullable = false, length = 13, unique = true)
    private String isbn;

    @Column(name = "total_copies", nullable = false)
    private int totalCopies;

    @Column(name = "available_copies", nullable = false)
    private int availableCopies;

    /**
     * Optimistic lock. Protects available_copies if a book is edited (PUT) while a copy is being issued.
     */
    @Version
    @Column(nullable = false)
    private Long version = 0L;

    /** Owning side of Book <-> Category. LAZY. */
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "book_categories",
            joinColumns = @JoinColumn(name = "book_id"),
            inverseJoinColumns = @JoinColumn(name = "category_id"))
    private Set<Category> categories = new HashSet<>();

    public int issuedCopies() {
        return totalCopies - availableCopies;
    }


    
    public void decrementAvailableCopies() {
        availableCopies--;
    }

    public void incrementAvailableCopies() {
        availableCopies++;
    }

    public void replaceCategories(Set<Category> newCategories) {
        categories.clear();
        categories.addAll(newCategories);
    }
}