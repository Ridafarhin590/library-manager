import { parseDay } from '../../../core/services/dates';
import { pageParams } from '../../../core/services/paging';
import type { IssueLoanBodyDto, LoanDto } from '../../../dto/loan.dto';
import type { IssueAsk, Loan, MemberLoansQuery } from './loan.service';

export function toLoan(dto: LoanDto): Loan {
  return {
    id: dto.id,
    memberId: dto.memberId,
    bookId: dto.bookId,
    bookTitle: dto.bookTitle,
    bookIsbn: dto.bookIsbn,
    issued: parseDay(dto.issueDate),
    due: parseDay(dto.dueDate),
    returned: dto.returnDate ? parseDay(dto.returnDate) : null,
    fine: Number(dto.fineAmount),
    status: dto.status === 'ISSUED' ? 'issued' : 'returned',
  };
}

export function toIssueBody(ask: IssueAsk): IssueLoanBodyDto {
  return { memberId: ask.memberId, bookId: ask.bookId };
}

/** status is left out when null (full history), never sent as ''. */
export function toLoanParams(q: MemberLoansQuery): Record<string, string> {
  return {
    ...pageParams(q),
    ...(q.status ? { status: q.status === 'issued' ? 'ISSUED' : 'RETURNED' } : {}),
  };
}