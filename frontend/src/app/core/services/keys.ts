/** Every endpoint path. No endpoint string is written anywhere else. */
export const API_KEYS = {
  AUTH: { LOGIN: '/v1/auth/login', ME: '/v1/auth/me' },
  MEMBERS: {
    LIST: '/v1/members',
    ONE: (id: number) => `/v1/members/${id}`,
    LOANS: (id: number) => `/v1/members/${id}/loans`,
  },
  BOOKS: {
    LIST: '/v1/books',
    ONE: (id: number) => `/v1/books/${id}`,
    CATEGORIES: (id: number) => `/v1/books/${id}/categories`,
  },
  CATEGORIES: { LIST: '/v1/categories' },
  LOANS: {
    LIST: '/v1/loans',
    ONE: (id: number) => `/v1/loans/${id}`,
    RETURN: (id: number) => `/v1/loans/${id}/return`,
  },
} as const;