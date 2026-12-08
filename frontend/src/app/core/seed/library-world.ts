import { inject, Injectable } from '@angular/core';
import type { BookDto } from '../../dto/book.dto';
import type { CategoryDto } from '../../dto/category.dto';
import type { LoanDto } from '../../dto/loan.dto';
import type { MemberDto } from '../../dto/member.dto';
import { CLOCK } from '../services/clock.service';
import { formatDay } from '../services/dates';

/** The backend's settings (application.yml, library.loan). */
export const LOAN_RULES = { maxActiveLoans: 3, loanPeriodDays: 14, finePerDay: 5 } as const;

export interface MemberRow extends MemberDto {
  readonly deleted: boolean;
}

export interface BookRow extends Omit<BookDto, 'categories'> {
  readonly categoryIds: readonly number[];
  readonly deleted: boolean;
}

/**
 * One shared in-memory library for all InMemory services, because issuing a book changes a
 * member's loans and a book's copies at the same time. Rows are kept in the server's DTO shape.
 */
@Injectable({ providedIn: 'root' })
export class LibraryWorld {
  private readonly clock = inject(CLOCK);

  private members: MemberRow[] = [];
  private books: BookRow[] = [];
  private categories: CategoryDto[] = [];
  private loanRows: LoanDto[] = [];
  private nextId = { member: 1, book: 1, category: 1, loan: 1 };

  constructor() {
    this.seed();
  }

  // ---- members ----
  activeMembers(): readonly MemberRow[] {
    return this.members.filter((m) => !m.deleted);
  }

  /** A member that is not deleted. */
  member(id: number): MemberRow | undefined {
    return this.members.find((m) => m.id === id && !m.deleted);
  }

  /** Any member, deleted or not (loan history stays readable). */
  memberEvenDeleted(id: number): MemberRow | undefined {
    return this.members.find((m) => m.id === id);
  }

  emailTaken(email: string, exceptId?: number): boolean {
    return this.members.some((m) => m.email === email && m.id !== exceptId);
  }

  addMember(fields: Pick<MemberDto, 'name' | 'email' | 'phone'>): MemberRow {
    const now = this.now();
    const row: MemberRow = {
      ...fields,
      id: this.nextId.member++,
      status: 'ACTIVE',
      createdAt: now,
      updatedAt: now,
      deleted: false,
    };
    this.members.push(row);
    return row;
  }

  changeMember(id: number, changes: Partial<MemberRow>): MemberRow {
    return this.replace(this.members, id, { ...changes, updatedAt: this.now() });
  }

  // ---- books ----
  activeBooks(): readonly BookRow[] {
    return this.books.filter((b) => !b.deleted);
  }

  book(id: number): BookRow | undefined {
    return this.books.find((b) => b.id === id && !b.deleted);
  }

  isbnTaken(isbn: string, exceptId?: number): boolean {
    return this.books.some((b) => b.isbn === isbn && b.id !== exceptId);
  }

  addBook(fields: Pick<BookDto, 'title' | 'author' | 'isbn' | 'totalCopies'>): BookRow {
    const now = this.now();
    const row: BookRow = {
      ...fields,
      id: this.nextId.book++,
      availableCopies: fields.totalCopies,
      categoryIds: [],
      createdAt: now,
      updatedAt: now,
      deleted: false,
    };
    this.books.push(row);
    return row;
  }

  changeBook(id: number, changes: Partial<BookRow>): BookRow {
    return this.replace(this.books, id, { ...changes, updatedAt: this.now() });
  }

  /** A book row in the server's shape, categories sorted by name like BookMapper. */
  bookDto(row: BookRow): BookDto {
    const categories = this.categories
      .filter((c) => row.categoryIds.includes(c.id))
      .sort((a, b) => a.name.localeCompare(b.name));
    return {
      id: row.id,
      title: row.title,
      author: row.author,
      isbn: row.isbn,
      totalCopies: row.totalCopies,
      availableCopies: row.availableCopies,
      categories,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  // ---- categories ----
  allCategories(): readonly CategoryDto[] {
    return this.categories;
  }

  category(id: number): CategoryDto | undefined {
    return this.categories.find((c) => c.id === id);
  }

  categoryNameTaken(name: string): boolean {
    return this.categories.some((c) => c.name.toLowerCase() === name.toLowerCase());
  }

  addCategory(name: string): CategoryDto {
    const row: CategoryDto = { id: this.nextId.category++, name };
    this.categories.push(row);
    return row;
  }

  // ---- loans ----
  loans(): readonly LoanDto[] {
    return this.loanRows;
  }

  loan(id: number): LoanDto | undefined {
    return this.loanRows.find((l) => l.id === id);
  }

  /** Issues one copy: due = today + 14 days, one copy fewer on the shelf (rules 5 and 6). */
  addLoan(memberId: number, bookId: number, today: Date): LoanDto {
    const book = this.book(bookId);
    if (!book) throw new Error(`Book ${bookId} is missing`);
    const due = new Date(today.getFullYear(), today.getMonth(), today.getDate() + LOAN_RULES.loanPeriodDays);
    const row: LoanDto = {
      id: this.nextId.loan++,
      memberId,
      bookId,
      bookTitle: book.title,
      bookIsbn: book.isbn,
      issueDate: formatDay(today),
      dueDate: formatDay(due),
      returnDate: null,
      fineAmount: 0,
      status: 'ISSUED',
    };
    this.loanRows.push(row);
    this.changeBook(bookId, { availableCopies: book.availableCopies - 1 });
    return row;
  }

  /** Returns a copy: the fine is set, one copy more on the shelf. */
  closeLoan(id: number, returnDay: string, fine: number): LoanDto {
    const loan = this.replace(this.loanRows, id, { returnDate: returnDay, fineAmount: fine, status: 'RETURNED' });
    const book = this.books.find((b) => b.id === loan.bookId);
    if (book) this.changeBook(book.id, { availableCopies: book.availableCopies + 1 });
    return loan;
  }

  private replace<T extends { readonly id: number }>(rows: T[], id: number, changes: Partial<T>): T {
    const index = rows.findIndex((r) => r.id === id);
    const row = { ...rows[index], ...changes };
    rows[index] = row;
    return row;
  }

  private now(): string {
    return this.clock.now().toISOString();
  }

  /** Sample data: one inactive member, a book with no copies left, a loan that is 6 days late. */
  private seed(): void {
    const today = this.clock.now();
    const daysAgo = (n: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - n);

    ['Fiction', 'History', 'Science', 'Children'].forEach((name) => this.addCategory(name));

    this.addMember({ name: 'Rahul Sharma', email: 'rahul@example.com', phone: '9876543210' });
    this.addMember({ name: 'Priya Nair', email: 'priya@example.com', phone: '9123456780' });
    this.addMember({ name: 'Amit Verma', email: 'amit@example.com', phone: '9988776655' });
    const inactive = this.addMember({ name: 'Sneha Iyer', email: 'sneha@example.com', phone: '8899001122' });
    this.changeMember(inactive.id, { status: 'INACTIVE' });
    this.addMember({ name: 'Karan Mehta', email: 'karan@example.com', phone: '7788990011' });

    const books = [
      { title: 'Godaan', author: 'Munshi Premchand', isbn: '9780000000001', totalCopies: 3, cats: [1] },
      { title: 'Malgudi Days', author: 'R. K. Narayan', isbn: '9780000000002', totalCopies: 2, cats: [1, 4] },
      { title: 'The Discovery of India', author: 'Jawaharlal Nehru', isbn: '9780000000003', totalCopies: 2, cats: [2] },
      { title: 'Wings of Fire', author: 'A. P. J. Abdul Kalam', isbn: '9780000000004', totalCopies: 1, cats: [3] },
      { title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', totalCopies: 4, cats: [3] },
      { title: 'Panchatantra', author: 'Vishnu Sharma', isbn: '9780000000006', totalCopies: 5, cats: [4] },
    ];
    for (const { cats, ...fields } of books) {
      const row = this.addBook(fields);
      this.changeBook(row.id, { categoryIds: cats });
    }

    this.addLoan(1, 1, daysAgo(3));
    this.addLoan(1, 5, daysAgo(1));
    this.addLoan(2, 4, daysAgo(20)); // due 6 days ago: Rs 30 fine if returned today; book 4 has no copies left
    const old = this.addLoan(3, 2, daysAgo(30));
    this.closeLoan(old.id, formatDay(daysAgo(18)), 0);
  }
}