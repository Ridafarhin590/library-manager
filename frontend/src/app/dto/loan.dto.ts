export type LoanStatusDto = 'ISSUED' | 'RETURNED';

export interface LoanDto {
  readonly id: number;
  readonly memberId: number;
  readonly bookId: number;
  readonly bookTitle: string;
  readonly bookIsbn: string;
  /** "2026-12-07" (a LocalDate). Read it with parseDay(), never new Date(). */
  readonly issueDate: string;
  readonly dueDate: string;
  readonly returnDate: string | null;
  /** Rupees. */
  readonly fineAmount: number;
  readonly status: LoanStatusDto;
}

export interface IssueLoanBodyDto {
  readonly memberId: number;
  readonly bookId: number;
}