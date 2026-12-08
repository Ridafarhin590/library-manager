import { pageParams, toPage } from './paging';

describe('paging', () => {
  it('builds page, size and sort the way Spring reads them', () => {
    expect(pageParams({ page: 2, size: 25, sort: { key: 'title', dir: 'desc' } })).toEqual({
      page: '2',
      size: '25',
      sort: 'title,desc',
    });
  });

  it('maps a PageResponseDto to a Page', () => {
    const page = toPage(
      { content: [{ n: 1 }, { n: 2 }], page: 0, size: 25, totalElements: 2, totalPages: 1, last: true },
      (d) => d.n * 10,
    );
    expect(page).toEqual({ rows: [10, 20], total: 2, page: 0, pages: 1, last: true });
  });
});