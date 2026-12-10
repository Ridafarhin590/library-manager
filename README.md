# Library Management System

<<<<<<< HEAD
A full-stack library management application: a RESTful backend built with **Java 17, Spring Boot 3.3.5, Spring Security (JWT), Spring Data JPA, Hibernate, PostgreSQL and Flyway**, and an **Angular admin panel** that uses the API.

This project is developed as an internship assignment based on the requirements provided by **Senior Ayush Sir**. It demonstrates practical backend and frontend development, clean architecture, database management, security, business logic implementation and software engineering best practices.

---

## 1. Project Overview

The Library Management System manages library members, books, categories and book borrowing.

- The **backend** provides APIs to log in, register members, manage books, issue and return books, calculate late fines and keep loan history.
- The **frontend** is an admin panel where library staff log in and do all of this from the browser.
- Access is protected with **JWT login** and two roles: **Admin** and **Librarian**.
=======
A full-stack library application: a **Spring Boot REST API** (Java 17, Spring Boot 3.3.5, Spring Data JPA, Hibernate, PostgreSQL, Flyway) and an **Angular admin panel** that uses it.

This project is developed as an internship assignment based on the requirements provided by **Senior Ayush Sir**. It demonstrates practical backend and frontend development, clean layered architecture, database management, business rules, testing, and software engineering best practices.

## 1. Project Overview

The Library Management System manages library members, books, categories, and book borrowing.

- The **backend** provides APIs to register members, manage books and categories, issue and return books, calculate late fines, and keep loan history.
- The **frontend** is an admin panel where a librarian does all of this from the browser. It can run on sample data with no backend, or against the real API.
>>>>>>> feature/jwt-auth

## 2. Repository Layout

The repository holds two separate apps:

| Folder | What | Port |
|---|---|---|
| `backend/` | Spring Boot REST API + PostgreSQL (Flyway) | 8080 |
| `frontend/` | Angular admin panel | 4200 |

```
library-manager/
├── backend/      Spring Boot API
├── frontend/     Angular admin panel
├── .gitignore
├── .gitattributes
└── README.md
```

The frontend calls the backend only through `/api`, which `frontend/proxy.conf.json` forwards to `http://localhost:8080`.

```text
Browser → localhost:4200 (Angular) → /api → proxy → localhost:8080 (Spring Boot) → PostgreSQL
```

## 3. Technology Stack

### Backend

| Technology | Purpose |
|---|---|
| Java 17 | Programming language |
| Spring Boot 3.3.5 | Backend framework |
<<<<<<< HEAD
| Maven (wrapper) | Build and dependency management |
| Spring Web | REST API development |
| Spring Security 6 | Authentication and role-based access |
| jjwt 0.12.6 | Signing and reading JWT tokens (HS256) |
| BCrypt | Password hashing |
| Spring Data JPA | Database operations |
| Hibernate | ORM |
=======
| Maven (wrapper `mvnw`) | Build and dependency management |
| Spring Web | REST API development |
| Spring Data JPA + Hibernate | Database access and ORM |
>>>>>>> feature/jwt-auth
| PostgreSQL | Relational database |
| Flyway | Database migrations |
| Jakarta Validation | Input validation |
| Lombok | Boilerplate reduction |

### Frontend

| Technology | Purpose |
|---|---|
<<<<<<< HEAD
| Angular 22 | Frontend framework (standalone components, zoneless, signals, OnPush) |
| TypeScript (strict) | Programming language |
| RxJS | HTTP streams, debounce, request cancelling |
| Reactive Forms | Forms and validation |
| Functional interceptors and guards | Adding the token, logging out on 401, protecting pages |
| Vitest | Unit tests |
| angular-eslint | Linting |
=======
| Angular 22 | Standalone components, zoneless change detection, OnPush |
| TypeScript (strict) | Typed code |
| Signals (`signal`, `computed`, `linkedSignal`) | Page state |
| RxJS | HTTP calls, debounce, cancelling old requests |
| Reactive Forms | Forms and validation |
| Vitest | Unit tests |
| ESLint (angular-eslint) | Code quality |
>>>>>>> feature/jwt-auth

## 4. Key Features

### Login and Roles (JWT)

- Login with username and password (`POST /api/v1/auth/login`), which returns a signed JWT.
- Token valid for **60 minutes**; every API call sends it as `Authorization: Bearer <token>`.
- Two roles:
  - **Admin:** full access (add, edit, delete members, books and categories; issue and return).
  - **Librarian:** can view everything and **issue and return** books only.
- Passwords are stored as **BCrypt hashes** in the `users` table, never as plain text.
- Admin and librarian accounts are created on first start from environment variables.
- Stateless: no server session and no cookies.
- Clear JSON errors: `401 UNAUTHORIZED`, `401 TOKEN_EXPIRED`, `401 BAD_CREDENTIALS`, `403 FORBIDDEN`.

### Member Management
<<<<<<< HEAD

- Create and view members.
- Pagination and sorting for member listing.
- Search by name, email or phone (`?q=`).
- Retrieve member details by ID.
- Full update using PUT.
- Partial update using PATCH.
- Soft delete members (blocked while the member still holds books).
- Unique email validation.

### Book Management

- Add, view, update and delete books.
- Pagination and sorting.
- Search by title and author (`?q=`).
- List only books with a copy on the shelf (`?available=true`).
=======
- Create, view, update (PUT), partially update (PATCH) and soft delete members.
- Search by name, email or phone (`?q=`), with pagination and sorting.
- Unique email validation (case-insensitive).
- A member who still holds books cannot be deleted.

### Book Management
- Add, view, update and soft delete books.
- Search by title or author (`?q=`), pagination and sorting.
- Filter to books with a copy on the shelf (`?available=true`).
>>>>>>> feature/jwt-auth
- Track total and available copies.
- Assign multiple categories.
- Unique ISBN validation.

### Category Management
<<<<<<< HEAD

- Create and view categories.
- Assign one or more categories to books.
=======
- Create and list categories (no duplicate names).
>>>>>>> feature/jwt-auth
- Many-to-many relationship between books and categories.

### Book Issue and Return

- Issue books to eligible members.
<<<<<<< HEAD
- Return issued books.
- View books held now and the full loan history.
- Calculate late-return fines.
- Automatically update available book copies.
=======
- Return issued books with automatic fine calculation.
- View the books a member holds now, and their full loan history.
- Available copies update automatically.

### Admin Panel (frontend)
- Pages: Members (list, add/edit, profile with loans), Books (list, add/edit, categories), Categories, Issue a book, Return a book.
- Two modes: **sample data** (no backend) or **live API**.
- Search waits 300 ms after typing and cancels the older request.
- One request per Save click (no double submit).
- Field errors are shown under the input; business errors near the button; other errors as a toast.
- Loading, empty and failed states with **Try again**.
>>>>>>> feature/jwt-auth

### Admin Panel (frontend)

- Login page with a split layout, show/hide password, and a mobile layout.
- Every page except login needs a logged-in user (route guard); after login the user returns to the page they asked for.
- The session survives a page reload and is dropped when the token expires.
- A 401 from the API logs the user out automatically.
- Role-based screens: Add, Edit and Delete buttons are hidden for the Librarian.
- Sidebar shows the logged-in user, their role and a Log out button.
- Pages for Members, Books, Categories, Issue a book and Return a book.
- Two modes: sample data (no backend needed) or the real API.
- Search waits 300 ms after typing and cancels older requests.
- One request per Save click (no double submits).
- Field errors shown under the input; business errors shown near the button.
- Loading, failed (with "Try again") and empty states on every list.

## 5. Business Rules

<<<<<<< HEAD
All business rules are implemented in the **Service Layer** (backend). The frontend's sample-data mode follows the same rules and error codes.

| Rule | Description |
|---|---|
| 1 | A member can hold a maximum of 3 active books. |
| 2 | Books with zero available copies cannot be issued. |
| 3 | Deleted or inactive members cannot borrow books. |
| 4 | A member cannot borrow the same book twice simultaneously. |
| 5 | Loan period is 14 days, followed by a ₹5 daily fine. |
| 6 | Issue decreases available copies; return increases them. |
| 7 | Issue and return operations are transactional and roll back on failure. |
| 8 | Member email and book ISBN must be unique. |
| 9 | A member who still holds books cannot be deleted (`MEMBER_HAS_ACTIVE_LOANS`). |
| 10 | A book with copies on loan cannot be deleted, and its total copies cannot drop below the copies on loan. |
| 11 | Only a logged-in user can call the API; only an Admin can add, edit or delete. |

**Fine calculation:**

```
Late Days = Days between due date and return date
Fine      = Late Days × ₹5
=======
All business rules are implemented in the backend **Service Layer**. The frontend's sample-data mode follows the same rules and returns the same error codes.

| Rule | Description | Error code |
|---|---|---|
| 1 | A member can hold a maximum of 3 active books. | `LOAN_LIMIT_REACHED` |
| 2 | Books with zero available copies cannot be issued. | `NO_COPIES_AVAILABLE` |
| 3 | Deleted or inactive members cannot borrow books. | `MEMBER_NOT_ELIGIBLE` |
| 4 | A member cannot borrow the same book twice at the same time. | `BOOK_ALREADY_BORROWED` |
| 5 | Loan period is 14 days, followed by a ₹5 daily fine. | |
| 6 | Issue decreases available copies; return increases them. | |
| 7 | Issue and return are transactional and roll back on failure. | |
| 8 | Member email and book ISBN must be unique. | `DUPLICATE_EMAIL`, `DUPLICATE_ISBN` |
| 9 | A member or book with active loans cannot be deleted. | `MEMBER_HAS_ACTIVE_LOANS`, `BOOK_HAS_ACTIVE_LOANS` |
| 10 | Total copies cannot drop below the copies on loan. | `TOTAL_COPIES_BELOW_ISSUED` |

**Fine calculation:**

```text
Late Days = Days between due date and return date (0 if returned on or before the due date)

Fine = Late Days × ₹5
>>>>>>> feature/jwt-auth
```

`BigDecimal` is used for accurate money calculations.

## 6. Application Architecture

### Backend

<<<<<<< HEAD
```
        Client / Admin Panel / Postman
                     |
                     v
     Security filter chain (JWT check, role rules)
                     |
                     v
              Controller Layer
                     |
                     v
                Service Layer
              (Business Logic)
                     |
                     v
              Repository Layer
                     |
                     v
                PostgreSQL DB
```

- **Security:** `JwtAuthenticationFilter` reads the token; `SecurityConfig` decides who may call each URL.
- **Controller:** Handles HTTP requests and responses.
- **Service:** Implements business rules and transactions.
- **Repository:** Handles database operations.
- **DTO:** Separates request and response objects from entities.
- **Mapper:** Converts entities into DTOs.
- **Exception:** Handles application errors consistently.
=======
```text
        Client / Admin panel / Postman
               |
               v
       Controller Layer
               |
               v
         Service Layer
        (Business Logic)
               |
               v
       Repository Layer
               |
               v
        PostgreSQL DB
```

- **Controller:** handles HTTP requests and responses.
- **Service:** business rules and transactions.
- **Repository:** database queries.
- **DTO:** request and response objects, separate from entities.
- **Mapper:** converts entities into response DTOs.
- **Exception:** consistent error responses.
>>>>>>> feature/jwt-auth

Controllers contain no business logic, and entities are never returned directly from the API.

### Frontend

<<<<<<< HEAD
```
Page (component)  →  Store  →  Service token  →  Http service / InMemory service  →  Map + DTO
                                                        |
                              interceptors (request id → auth token → errors)
                                                        |
                                              proxy /api → localhost:8080
```

- **Page:** shows data and passes clicks to the store.
- **Store:** page state in signals (loading, search, sort, page, save, errors).
- **Service token:** picks the Http or InMemory service from the app mode.
- **Http service:** the only place that knows URLs and DTOs.
- **InMemory service:** the same methods and rules on sample data.
- **Map:** converts backend JSON to view models (dates, enums, trimmed text).
- **SessionService:** keeps the logged-in user and token; `authGuard` protects pages; `authInterceptor` adds the token.

## 7. API Response Format

Every successful response is wrapped in `ApiResponse<T>`:

```json
{
  "success": true,
  "message": "Member fetched successfully",
  "data": { "id": 1, "name": "Rahul Sharma" },
  "timestamp": "2026-12-08T10:20:39.793Z"
}
```

Login response:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "tokenType": "Bearer",
    "expiresAt": "2026-12-11T11:00:00Z",
    "username": "admin",
    "role": "ADMIN"
  },
  "timestamp": "2026-12-11T10:00:00.000Z"
}
```

Errors use `ApiError`:

```json
{
  "timestamp": "2026-12-08T10:30:00.000Z",
  "status": 409,
  "error": "Conflict",
  "code": "LOAN_LIMIT_REACHED",
  "message": "Member 1 already holds 3 books",
  "path": "/api/v1/loans"
}
```

DELETE requests return `204 No Content` with no body.

## 8. Project Structure

### backend/

```
=======
```text
Page (component)  →  Store  →  Service token  →  Http service | InMemory service  →  Map + DTO
```

- **Page:** shows data and passes clicks to its store.
- **Store:** page state in signals (loading, search, sort, page, saving, errors).
- **Service token:** an abstract class that picks the Http or InMemory service from the mode.
- **Http service:** the only place that knows URLs and DTOs.
- **InMemory service:** the same methods and rules on sample data.
- **Map:** converts server JSON to view models (dates, enums, trimmed text) and back.
- **Interceptors:** add `X-Request-Id` to every call and turn every error into one `ApiError`.

## 7. Project Structure

### backend/

```text
>>>>>>> feature/jwt-auth
backend/
├── .mvn/
├── src/
│   ├── main/
│   │   ├── java/com/library/manager/
│   │   │   ├── LibraryManagerApplication.java
│   │   │   ├── config/
<<<<<<< HEAD
│   │   │   │   ├── AdminUserSeeder.java
│   │   │   │   ├── ClockConfig.java
│   │   │   │   ├── JpaAuditingConfig.java
│   │   │   │   ├── JwtProperties.java
│   │   │   │   ├── LoanProperties.java
│   │   │   │   └── RequestIdFilter.java
│   │   │   ├── controller/
│   │   │   │   ├── AuthController.java
=======
│   │   │   │   ├── ClockConfig.java
│   │   │   │   ├── JpaAuditingConfig.java
│   │   │   │   ├── LoanProperties.java
│   │   │   │   └── RequestIdFilter.java
│   │   │   ├── controller/
>>>>>>> feature/jwt-auth
│   │   │   │   ├── BookController.java
│   │   │   │   ├── CategoryController.java
│   │   │   │   ├── LoanController.java
│   │   │   │   ├── LocationHeader.java
│   │   │   │   └── MemberController.java
│   │   │   ├── dto/
│   │   │   │   ├── ValidationPatterns.java
│   │   │   │   ├── request/
│   │   │   │   │   ├── AssignCategoriesRequest.java
│   │   │   │   │   ├── BookRequest.java
│   │   │   │   │   ├── CategoryRequest.java
│   │   │   │   │   ├── CreateMemberRequest.java
│   │   │   │   │   ├── IssueBookRequest.java
<<<<<<< HEAD
│   │   │   │   │   ├── LoginRequest.java
=======
>>>>>>> feature/jwt-auth
│   │   │   │   │   ├── PatchMemberRequest.java
│   │   │   │   │   └── UpdateMemberRequest.java
│   │   │   │   └── response/
│   │   │   │       ├── ApiResponse.java
│   │   │   │       ├── BookResponse.java
│   │   │   │       ├── CategoryResponse.java
<<<<<<< HEAD
│   │   │   │       ├── CurrentUserResponse.java
│   │   │   │       ├── LoanResponse.java
│   │   │   │       ├── LoginResponse.java
│   │   │   │       ├── MemberResponse.java
│   │   │   │       └── PageResponse.java
│   │   │   ├── entity/
│   │   │   │   ├── AppUser.java
=======
│   │   │   │       ├── LoanResponse.java
│   │   │   │       ├── MemberResponse.java
│   │   │   │       └── PageResponse.java
│   │   │   ├── entity/
>>>>>>> feature/jwt-auth
│   │   │   │   ├── BaseEntity.java
│   │   │   │   ├── Book.java
│   │   │   │   ├── Category.java
│   │   │   │   ├── Loan.java
│   │   │   │   ├── LoanStatus.java
│   │   │   │   ├── Member.java
<<<<<<< HEAD
│   │   │   │   ├── MemberStatus.java
│   │   │   │   └── Role.java
=======
│   │   │   │   └── MemberStatus.java
>>>>>>> feature/jwt-auth
│   │   │   ├── exception/
│   │   │   │   ├── ApiError.java
│   │   │   │   ├── ApiException.java
│   │   │   │   ├── BusinessRuleException.java
│   │   │   │   ├── DuplicateResourceException.java
│   │   │   │   ├── ErrorCode.java
│   │   │   │   ├── GlobalExceptionHandler.java
<<<<<<< HEAD
│   │   │   │   ├── InvalidCredentialsException.java
=======
>>>>>>> feature/jwt-auth
│   │   │   │   ├── InvalidRequestException.java
│   │   │   │   └── ResourceNotFoundException.java
│   │   │   ├── mapper/
│   │   │   │   ├── BookMapper.java
│   │   │   │   ├── CategoryMapper.java
│   │   │   │   ├── LoanMapper.java
│   │   │   │   └── MemberMapper.java
│   │   │   ├── repository/
│   │   │   │   ├── BookRepository.java
│   │   │   │   ├── CategoryRepository.java
│   │   │   │   ├── LoanRepository.java
<<<<<<< HEAD
│   │   │   │   ├── MemberRepository.java
│   │   │   │   └── UserRepository.java
│   │   │   ├── security/
│   │   │   │   ├── JwtAuthenticationFilter.java
│   │   │   │   ├── JwtService.java
│   │   │   │   ├── RestAccessDeniedHandler.java
│   │   │   │   ├── RestAuthenticationEntryPoint.java
│   │   │   │   ├── SecurityConfig.java
│   │   │   │   └── SecurityErrorWriter.java
│   │   │   ├── service/
│   │   │   │   ├── AuthService.java
=======
│   │   │   │   └── MemberRepository.java
│   │   │   ├── service/
>>>>>>> feature/jwt-auth
│   │   │   │   ├── BookService.java
│   │   │   │   ├── CategoryService.java
│   │   │   │   ├── FineCalculator.java
│   │   │   │   ├── LoanService.java
│   │   │   │   └── MemberService.java
│   │   │   ├── support/
│   │   │   │   └── MutableClock.java
│   │   │   └── util/
│   │   │       └── SortGuard.java
│   │   └── resources/
│   │       ├── db/migration/
│   │       │   ├── V1__create_members.sql
│   │       │   ├── V2__create_books_and_categories.sql
<<<<<<< HEAD
│   │       │   ├── V3__create_loans.sql
│   │       │   └── V4__create_users.sql
=======
│   │       │   └── V3__create_loans.sql
>>>>>>> feature/jwt-auth
│   │       ├── application.yml
│   │       ├── application-dev.yml
│   │       ├── application-prod.yml
│   │       └── application-test.yml
│   └── test/java/com/library/manager/
<<<<<<< HEAD
│       └── LibraryManagerApplicationTests.java
├── mvnw
├── mvnw.cmd
└── pom.xml
=======
├── mvnw
├── mvnw.cmd
└── pom.xml
```

### frontend/

```text
frontend/
├── angular.json            build/serve settings ("local" = real API + proxy)
├── proxy.conf.json         /api → http://localhost:8080
├── package.json            npm start, npm run start:local, test, lint, build
└── src/
    ├── main.ts
    ├── styles.scss         design for the whole app
    ├── environments/
    │   ├── environment.ts          apiMode 'memory' (sample data)
    │   └── environment.local.ts    apiMode 'http'   (real API)
    ├── testing/            test helpers + fixtures (fake server answers)
    └── app/
        ├── app.config.ts   router, HttpClient, interceptors
        ├── app.routes.ts   lazy-loaded features
        ├── app.ts / app.html / app.scss   sidebar layout + toasts
        ├── dto/            server JSON shapes
        ├── core/
        │   ├── services/       paging, dates, errors, toasts, load/list/save helpers
        │   ├── interceptors/   request id + error handling
        │   ├── components/     load-failed box, pager
        │   └── seed/           sample data for memory mode
        └── features/
            ├── members/    pages + store + service token + http/in-memory services + map
            ├── books/
            ├── categories/
            └── loans/      issue + return
>>>>>>> feature/jwt-auth
```

### frontend/

```
frontend/
├── angular.json               build/serve settings ("local" = real API + proxy)
├── proxy.conf.json            /api → http://localhost:8080
├── package.json               npm start, npm run start:local, test, lint, build
└── src/
    ├── main.ts
    ├── styles.scss            design system (colours, buttons, tables, cards, login page)
    ├── environments/          environment.ts (memory), environment.local.ts (http)
    ├── testing/               test helpers + fixtures/*.json (fake API answers)
    └── app/
        ├── app.config.ts      router, HttpClient, interceptors, mode
        ├── app.routes.ts      lazy routes for each feature, login route, guards
        ├── app.ts / app.html  sidebar layout, logged-in user box, toasts
        ├── dto/               backend JSON shapes (incl. auth.dto.ts)
        ├── core/
        │   ├── auth/          auth-api, http/in-memory auth, session.service,
        │   │                  auth.interceptor, auth.guard (+ tests)
        │   ├── services/      paging, dates, api-error, load, list-controls, save-runner, toast, keys
        │   ├── interceptors/  request-id, error
        │   ├── components/    load-failed, pager
        │   └── seed/          library-world (sample data), memory-tools
        └── features/
            ├── auth/          login page
            ├── members/       list, form, detail pages + stores + services
            ├── books/         list, form pages + stores + services
            ├── categories/    page + store + services
            └── loans/         issue, return pages + stores + services
```

Each feature folder has the same layout: `components/` (pages), `services/` (store, service token, Http service, InMemory service, map, tests) and a `*.routes.ts` file.

## 9. Database Design

Main database tables:

| Table | Purpose |
|---|---|
| `members` | Member information |
| `books` | Book details and inventory |
| `categories` | Book categories |
| `loans` | Issue and return records |
| `book_categories` | Book-category mapping |
| `users` | Login accounts: username, BCrypt password hash, role (ADMIN / LIBRARIAN), enabled |

### BaseEntity

Shared audit fields:

<<<<<<< HEAD
- `id`
- `createdAt`
- `updatedAt`
- `createdBy` (the logged-in username, or `system`)
- `updatedBy`
- `isDeleted`
=======
- id
- createdAt
- updatedAt
- createdBy
- updatedBy
- isDeleted (soft delete)
>>>>>>> feature/jwt-auth

### JPA Relationships

- Member → Loan: `@OneToMany`
- Loan → Member: `@ManyToOne`
- Loan → Book: `@ManyToOne`
- Book ↔ Category: `@ManyToMany`

Relationships use LAZY fetching. Database integrity is kept with primary keys, foreign keys, unique constraints, check constraints, and indexes.

<<<<<<< HEAD
Database integrity is maintained through primary keys, foreign keys, unique constraints, check constraints and indexes.

## 10. REST API Endpoints

Base URL: `/api/v1`

| Method | Endpoint | Operation | Who |
|---|---|---|---|
| POST | `/auth/login` | Log in, get a JWT | Everyone |
| GET | `/auth/me` | Current user and role | Logged in |
| POST | `/members` | Create member | Admin |
| GET | `/members?q=&page=&size=&sort=` | List / search members | Logged in |
| GET | `/members/{id}` | Get member | Logged in |
| PUT | `/members/{id}` | Full update | Admin |
| PATCH | `/members/{id}` | Partial update | Admin |
| DELETE | `/members/{id}` | Soft delete (409 if the member holds books) | Admin |
| GET | `/members/{id}/loans?status=ISSUED` | Books held now | Logged in |
| GET | `/members/{id}/loans` | Full loan history | Logged in |
| POST | `/books` | Create book | Admin |
| GET | `/books?q=&available=&page=&size=&sort=` | List / search books | Logged in |
| GET | `/books/{id}` | Get book | Logged in |
| PUT | `/books/{id}` | Update book | Admin |
| DELETE | `/books/{id}` | Soft delete (409 if copies are on loan) | Admin |
| PUT | `/books/{id}/categories` | Assign categories | Admin |
| POST | `/categories` | Create category | Admin |
| GET | `/categories` | List categories | Logged in |
| POST | `/loans` | Issue book | Admin, Librarian |
| POST | `/loans/{id}/return` | Return book | Admin, Librarian |
| GET | `/loans/{id}` | Get loan | Logged in |

Every endpoint except `/auth/login` needs the header `Authorization: Bearer <token>`.
=======
## 9. REST API

Base URL: `/api/v1`

### Endpoints

| Method | Endpoint | Operation |
|---|---|---|
| POST | `/members` | Create member |
| GET | `/members` | List members (`?q=` search name/email/phone, `page`, `size`, `sort`) |
| GET | `/members/{id}` | Get member |
| PUT | `/members/{id}` | Full update |
| PATCH | `/members/{id}` | Partial update |
| DELETE | `/members/{id}` | Soft delete (409 if the member holds books) |
| GET | `/members/{id}/loans` | Loan history (`?status=ISSUED` for books held now) |
| POST | `/books` | Create book |
| GET | `/books` | List books (`?q=` title/author, `?available=true`, `page`, `size`, `sort`) |
| GET | `/books/{id}` | Get book |
| PUT | `/books/{id}` | Update book |
| DELETE | `/books/{id}` | Soft delete (409 if copies are on loan) |
| PUT | `/books/{id}/categories` | Assign categories |
| POST | `/categories` | Create category |
| GET | `/categories` | List categories |
| POST | `/loans` | Issue book (`{ memberId, bookId }`) |
| POST | `/loans/{id}/return` | Return book |
| GET | `/loans/{id}` | Get loan |

### Response format

Every successful response is wrapped in one global format:

```json
{
  "success": true,
  "message": "Book issued successfully",
  "data": { "...": "..." },
  "timestamp": "2026-12-07T10:20:39.793Z"
}
```

`DELETE` returns `204 No Content` with no body. `POST` create endpoints return `201 Created` with a `Location` header.

Errors use one shape:

```json
{
  "timestamp": "2026-12-07T10:30:00.000Z",
  "status": 409,
  "error": "Conflict",
  "code": "LOAN_LIMIT_REACHED",
  "message": "Member 1 already holds 3 books",
  "path": "/api/v1/loans",
  "fieldErrors": []
}
```

Clients switch on `code`; `message` is for people. Every response carries an `X-Request-Id` header that also appears in the server logs.
>>>>>>> feature/jwt-auth

## 11. Validation and Exception Handling

Uses Jakarta Bean Validation: `@Valid`, `@NotBlank`, `@NotNull`, `@Email`, `@Size`, `@Pattern`, `@Positive`.

Custom exceptions:

- `ResourceNotFoundException`
- `DuplicateResourceException`
- `BusinessRuleException`
- `InvalidRequestException`
- `InvalidCredentialsException`

<<<<<<< HEAD
A central `@RestControllerAdvice` returns consistent JSON error responses, each with a machine-readable `code` (for example `DUPLICATE_EMAIL`, `LOAN_LIMIT_REACHED`, `NO_COPIES_AVAILABLE`, `INVALID_SORT_FIELD`). Security errors use the same shape:

| Status | Code | When |
|---|---|---|
| 401 | `BAD_CREDENTIALS` | Wrong username or password |
| 401 | `UNAUTHORIZED` | No token, or a bad token |
| 401 | `TOKEN_EXPIRED` | Token older than 60 minutes |
| 403 | `FORBIDDEN` | Logged in, but the role may not do this |
=======
A central `@RestControllerAdvice` (`GlobalExceptionHandler`) turns every exception into the error shape above.

HTTP status codes: `200`, `201`, `204`, `400`, `404`, `405`, `409`, and `500`.
>>>>>>> feature/jwt-auth

HTTP status codes: 200, 201, 204, 400, 401, 403, 404, 409 and 500.

Every request carries an `X-Request-Id` header (added by the frontend, read by `RequestIdFilter`), so one call can be traced in the logs.

## 12. Transactions and Performance

<<<<<<< HEAD
- `@Transactional` on issue and return service methods.
- Rollback if any operation fails.
- Row locking (`PESSIMISTIC_WRITE`) and versioning to protect concurrent inventory updates.
- Pagination and sorting to prevent large responses; sort fields are checked by `SortGuard`.
- `JOIN FETCH` queries (with a separate `countQuery` for paging) and `@BatchSize` to address N+1 queries.
- Hibernate statistics and SQL logging for query analysis.
=======
- `@Transactional` on issue and return; rollback if any step fails.
- Pessimistic row locks (`SELECT ... FOR UPDATE`) on the member and book while issuing or returning, so two requests cannot take the last copy or pass the 3-book limit at the same time.
- Pagination and sorting on every list; sorting is allowed only on known fields (`SortGuard`, `INVALID_SORT_FIELD`).
- `JOIN FETCH` queries (with a separate `countQuery` for paging) and `@BatchSize` to avoid N+1 queries.
>>>>>>> feature/jwt-auth
- Explicit fetching and DTO mapping to avoid unexpected lazy loading.

## 13. Database Migrations and Profiles

Flyway manages schema changes through versioned SQL files:

<<<<<<< HEAD
```
db/migration/
=======
```text
backend/src/main/resources/db/migration/
>>>>>>> feature/jwt-auth
├── V1__create_members.sql
├── V2__create_books_and_categories.sql
├── V3__create_loans.sql
└── V4__create_users.sql
```

| File | Purpose |
|---|---|
<<<<<<< HEAD
| `application.yml` | Shared configuration (incl. JWT settings) |
| `application-dev.yml` | Development |
| `application-test.yml` | Automated testing |
| `application-prod.yml` | Production |

**Secrets are never written in committed files.** They come only from environment variables:

| Variable | Purpose |
|---|---|
| `DB_PASSWORD` | PostgreSQL password |
| `JWT_SECRET` | Key that signs the tokens (at least 32 characters, random) |
| `ADMIN_PASSWORD` | Password for the `admin` account, used on first start |
| `LIBRARIAN_PASSWORD` | Password for the `librarian` account, used on first start |
| `JWT_EXPIRATION_MINUTES` | Optional, default 60 |

If tests are intended to use H2, configure an H2 JDBC URL such as `jdbc:h2:mem:library_test;MODE=PostgreSQL`. H2 compatibility mode is not a complete substitute for PostgreSQL integration testing.
=======
| `application.yml` | Shared configuration (including loan rules) |
| `application-dev.yml` | Local development |
| `application-test.yml` | Automated tests |
| `application-prod.yml` | Production |

The database password is read only from the `DB_PASSWORD` environment variable. Passwords and credentials are never committed to source files.
>>>>>>> feature/jwt-auth

## 14. Logging and Testing

<<<<<<< HEAD
**Logging:** SLF4J with DEBUG, INFO, WARN and ERROR levels. No `System.out.println`, passwords, tokens or personal data (email, phone) in logs; logs carry ids only.

**Backend testing coverage:**

=======
**Logging:** SLF4J with DEBUG, INFO, WARN and ERROR levels. Logs carry ids only; no `System.out.println`, passwords, tokens, emails or phone numbers.

**Backend tests** cover:
>>>>>>> feature/jwt-auth
- Member and book CRUD.
- Validation and duplicate checks.
- Loan limits and book availability.
- Issue and return, fine calculation.
- Transaction rollback and database constraints.
- N+1 query regression.
- Pagination and sorting.

<<<<<<< HEAD
**Frontend testing coverage (Vitest, 96 tests):**

- Http services: correct URL, method, params and body; responses mapped; errors turned into `ApiError`.
- InMemory services: the same business rules and error codes as the backend.
- Interceptors: error handling, `NETWORK` when the backend is down, request id, Bearer token added, logout on 401, no logout on 403.
- Login: right and wrong password, roles, expired session dropped, logout.
- Route guard: a logged-out user is sent to `/login?returnUrl=…`.
- Stores: search debounce and cancelling, sort resets to page 0, one POST per click.

Run tests:

```powershell
# backend
cd backend
.\mvnw test

# frontend
cd frontend
npm test
=======
```powershell
cd backend
.\mvnw test
```

**Frontend tests** (17 test files, 84 tests) cover:
- Http services: correct URL, method, params and body, and mapping of answers and errors.
- InMemory services: the same business rules and error codes as the backend.
- Interceptors: request id, `ApiError`, `NETWORK` when the backend is down, toasts.
- Stores: search debounce and cancel, one request per click, where errors are shown.

```powershell
cd frontend
npm test
npm run lint
npm run build
>>>>>>> feature/jwt-auth
```

## 15. Getting Started

### Prerequisites

- JDK 17
<<<<<<< HEAD
=======
- Node.js and npm
>>>>>>> feature/jwt-auth
- PostgreSQL
- Node.js (LTS) and npm
- Git
- Visual Studio Code

### Clone the repository

```powershell
git clone https://github.com/Ridafarhin590/library-manager.git
cd library-manager
```

<<<<<<< HEAD
### Configure the database

Create the database:
=======
### Create the database
>>>>>>> feature/jwt-auth

```sql
CREATE DATABASE library_dev;
```

<<<<<<< HEAD
`application-dev.yml` connects to `jdbc:postgresql://localhost:5432/library_dev` as `postgres`. The password is read only from the `DB_PASSWORD` environment variable.

### Run the backend

Create `backend/run-local.ps1` (it is git-ignored, never commit it):

```powershell
$env:DB_PASSWORD        = "your-local-db-password"
$env:JWT_SECRET         = "a-random-string-of-at-least-32-characters"
$env:ADMIN_PASSWORD     = "choose-admin-password"
$env:LIBRARIAN_PASSWORD = "choose-librarian-password"
.\mvnw.cmd spring-boot:run
```

Then run it:
=======
### Run the backend (terminal 1)
>>>>>>> feature/jwt-auth

```powershell
cd backend
.\run-local.ps1
```

Make a random JWT secret with:

```powershell
$b = New-Object byte[] 32; [System.Security.Cryptography.RandomNumberGenerator]::Fill($b); [Convert]::ToBase64String($b)
```

Wait for `Started LibraryManagerApplication`. Backend URL: `http://localhost:8080`

On first start the backend creates two accounts: `admin` and `librarian`, with the passwords from the environment variables. To reset a password, delete the row from `users` and restart.

Useful commands (inside `backend/`):

```powershell
.\mvnw clean
.\mvnw compile
.\mvnw test
.\mvnw package
.\mvnw spring-boot:run
```

Wait for `Started LibraryManagerApplication`. The API runs on `http://localhost:8080`. Flyway creates the tables on first start.

### Run the frontend (terminal 2)

In a second terminal:

```powershell
cd frontend
npm install
ng serve                          # sample data, no backend → http://localhost:4200
ng serve --configuration local    # real API on :8080 through the proxy → http://localhost:4200
```

| Command | Mode | Backend needed | Login |
|---|---|---|---|
| `ng serve` (`npm start`) | memory: in-memory services, sample data | No | `admin / admin123`, `librarian / librarian123` |
| `ng serve --configuration local` (`npm run start:local`) | http: real API through the proxy | Yes, on localhost:8080 | `admin` / `librarian` with the passwords from `run-local.ps1` |

The sidebar shows which mode is running: 🟠 Sample data (no backend) or 🟢 Live API (localhost:8080).

The sidebar shows which mode is running: 🟠 *Sample data (no backend)* or 🟢 *Live API (localhost:8080)*.

<<<<<<< HEAD
## 16. Git Workflow
=======
### Useful backend commands

```powershell
cd backend
.\mvnw clean
.\mvnw compile
.\mvnw test
.\mvnw package
.\mvnw spring-boot:run
```

## 15. Git Workflow
>>>>>>> feature/jwt-auth

The project follows feature-based development with separate branches and pull requests.

Example branches:

<<<<<<< HEAD
- `feature/member-management`
- `feature/book-management`
- `feature/category-management`
- `feature/issue-return`
- `feature/admin-panel`
- `feature/jwt-auth`
- `test/loan-service`
=======
```text
feature/member-management
feature/book-management
feature/issue-return
feature/admin-panel
chore/separate-backend-frontend
```
>>>>>>> feature/jwt-auth

Example commands:

```powershell
git switch main
git pull origin main
git switch -c feature/member-management

git add .
git commit -m "feat: add member management APIs"
git push -u origin feature/member-management
```

<<<<<<< HEAD
Create one pull request per feature and request code review. Include the test, lint and build output in the pull request.
=======
Create one pull request per feature and request code review. Include the lint, test and build output in the pull request.
>>>>>>> feature/jwt-auth

Before every commit, check `git status`: `run-local.ps1`, `.jwt-secret` and any file with a password must never appear.

## 17. Project Outcomes

This project demonstrates practical knowledge of:

- Java and OOP.
<<<<<<< HEAD
- Spring Boot and REST APIs.
- Spring Security, JWT and role-based access.
- JPA and Hibernate.
- PostgreSQL and Flyway.
- DTOs and validation.
- Exception handling.
- Transactions and concurrency.
- Pagination and query optimization.
- Angular (standalone components, signals, RxJS, reactive forms, guards, interceptors).
- Frontend–backend API integration.
=======
- Spring Boot and REST API design.
- JPA, Hibernate, PostgreSQL and Flyway.
- DTOs, validation and consistent error handling.
- Transactions, locking and concurrency.
- Pagination and query optimization (N+1).
- Angular with standalone components, signals and RxJS.
- Layered frontend architecture with a switchable data source.
>>>>>>> feature/jwt-auth
- Unit and integration testing.
- Git and GitHub collaboration.
- Clean code and layered architecture.

---

**Project:** Library Management System
**Assignment Brief:** Senior Ayush Sir
<<<<<<< HEAD
**Backend:** Java 17 + Spring Boot 3.3.5 + Spring Security (JWT)
**Frontend:** Angular 22 + TypeScript
**Database:** PostgreSQL
**Build Tools:** Maven, Angular CLI
**Architecture:** Security filter → Controller → Service → Repository (backend); Page → Store → Service → Map (frontend)
=======
**Backend:** Java 17 + Spring Boot 3.3.5 + PostgreSQL + Maven
**Frontend:** Angular 22 + TypeScript
**Architecture:** Controller → Service → Repository (backend), Page → Store → Service → Map (frontend)
>>>>>>> feature/jwt-auth
