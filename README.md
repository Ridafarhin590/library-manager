# Library Management System

A full-stack library management application: a **Spring Boot REST API** (Java 17, Spring Boot 3.3.5, Spring Security with JWT, Spring Data JPA, Hibernate, PostgreSQL, Flyway) and an **Angular admin panel** that uses it.

This project is developed as an internship assignment based on the requirements provided by **Senior Ayush Sir**. It demonstrates practical backend and frontend development, clean layered architecture, database management, security, business rules, testing, deployment and software engineering best practices.

## Live Demo

| Part | Link | Hosting |
|---|---|---|
| **Admin panel** | https://library-manager-theta-six.vercel.app | Vercel |
| **REST API** | https://library-manager-sfv5.onrender.com/api/v1 | Render (Docker) |
| **Database** | PostgreSQL | Neon |
| **Source code** | https://github.com/Ridafarhin590/library-manager | GitHub |

> The API runs on a free plan and sleeps after about 15 minutes without traffic. The first request after a break can take up to a minute; after that it responds normally.
>
> Login accounts for the live demo are shared privately. Passwords are never stored in this repository.

---

## 1. Project Overview

The Library Management System manages library members, books, categories and book borrowing.

- The **backend** provides APIs to log in, register members, manage books and categories, issue and return books, calculate late fines and keep loan history.
- The **frontend** is an admin panel where library staff log in and do all of this from the browser. It can run on sample data with no backend, or against the real API.
- Access is protected with **JWT login** and two roles: **Admin** and **Librarian**.

## 2. Repository Layout

The repository holds two separate apps:

| Folder | What | Local port |
|---|---|---|
| `backend/` | Spring Boot REST API + PostgreSQL (Flyway) | 8080 |
| `frontend/` | Angular admin panel | 4200 |

```text
library-manager/
├── backend/      Spring Boot API (+ Dockerfile for deployment)
├── frontend/     Angular admin panel (+ vercel.json for deployment)
├── .gitignore
├── .gitattributes
└── README.md
```

The frontend calls the backend only through `/api`:

```text
Local:     Browser → localhost:4200 (Angular) → /api → proxy.conf.json → localhost:8080 (Spring Boot) → PostgreSQL
Deployed:  Browser → Vercel (Angular)          → /api → vercel.json      → Render (Spring Boot)         → Neon PostgreSQL
```

Because the browser always calls `/api` on the same site, no CORS setup is needed.

## 3. Technology Stack

### Backend

| Technology | Purpose |
|---|---|
| Java 17 | Programming language |
| Spring Boot 3.3.5 | Backend framework |
| Maven (wrapper `mvnw`) | Build and dependency management |
| Spring Web | REST API development |
| Spring Security 6 | Authentication and role-based access |
| jjwt 0.12.6 | Signing and reading JWT tokens (HS256) |
| BCrypt | Password hashing |
| Spring Data JPA + Hibernate | Database access and ORM |
| PostgreSQL | Relational database |
| Flyway | Database migrations |
| Jakarta Validation | Input validation |
| Lombok | Boilerplate reduction |
| Docker | Packaging for deployment |

### Frontend

| Technology | Purpose |
|---|---|
| Angular 22 | Standalone components, zoneless change detection, OnPush |
| TypeScript (strict) | Typed code |
| Signals (`signal`, `computed`, `linkedSignal`) | Page state |
| RxJS | HTTP calls, debounce, cancelling old requests |
| Reactive Forms | Forms and validation |
| Functional interceptors and guards | Adding the token, logging out on 401, protecting pages |
| Vitest | Unit tests |
| ESLint (angular-eslint) | Code quality |

### Hosting

| Service | Used for | Plan |
|---|---|---|
| Vercel | Angular frontend | Hobby (free) |
| Render | Spring Boot backend (Docker web service) | Free |
| Neon | PostgreSQL database | Free |

## 4. Key Features

### Login and Roles (JWT)

- Login with username and password (`POST /api/v1/auth/login`), which returns a signed JWT.
- The token is valid for **60 minutes**; every API call sends it as `Authorization: Bearer <token>`.
- Two roles:
  - **Admin:** full access (add, edit and delete members, books and categories; issue and return).
  - **Librarian:** can view everything, and **issue and return** books only.
- Passwords are stored as **BCrypt hashes** in the `users` table, never as plain text.
- The `admin` and `librarian` accounts are created on first start from environment variables.
- Stateless: no server session and no cookies.
- Clear JSON errors: `401 BAD_CREDENTIALS`, `401 UNAUTHORIZED`, `401 TOKEN_EXPIRED`, `403 FORBIDDEN`.

### Member Management

- Create, view, update (PUT), partially update (PATCH) and soft delete members.
- Search by name, email or phone (`?q=`), with pagination and sorting.
- Unique email validation.
- A member who still holds books cannot be deleted.

### Book Management

- Add, view, update and soft delete books.
- Search by title or author (`?q=`), with pagination and sorting.
- Filter to books with a copy on the shelf (`?available=true`).
- Track total and available copies.
- Assign multiple categories.
- Unique ISBN validation.

### Category Management

- Create and list categories (no duplicate names).
- Many-to-many relationship between books and categories.

### Book Issue and Return

- Issue books to eligible members.
- Return issued books with automatic fine calculation.
- View the books a member holds now, and their full loan history.
- Available copies update automatically.

### Admin Panel (frontend)

- Login page with a split layout, show/hide password, and a mobile layout.
- Every page except login needs a logged-in user (route guard). After login, the user returns to the page they asked for.
- The session survives a page reload and is dropped when the token expires.
- A `401` from the API logs the user out automatically; a `403` does not.
- Role-based screens: Add, Edit and Delete buttons are hidden for the Librarian.
- The sidebar shows the logged-in user, their role and a **Log out** button.
- Pages: Members (list, add/edit, profile with loans), Books (list, add/edit, categories), Categories, Issue a book, Return a book.
- Search waits 300 ms after typing and cancels the older request.
- One request per Save click (no double submit).
- Field errors are shown under the input, business errors near the button, and other errors as a toast.
- Loading, empty and failed states, with **Try again**.

## 5. Business Rules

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
| 11 | Only a logged-in user can call the API; only an Admin can add, edit or delete. | `UNAUTHORIZED`, `FORBIDDEN` |

**Fine calculation:**

```text
Late Days = Days between due date and return date (0 if returned on or before the due date)
Fine      = Late Days × ₹5
```

`BigDecimal` is used for accurate money calculations.

## 6. Application Architecture

### Backend

```text
     Client / Admin panel / Postman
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
- **Controller:** handles HTTP requests and responses.
- **Service:** business rules and transactions.
- **Repository:** database queries.
- **DTO:** request and response objects, separate from entities.
- **Mapper:** converts entities into response DTOs.
- **Exception:** consistent error responses.

Controllers contain no business logic, and entities are never returned directly from the API.

### Frontend

```text
Page (component)  →  Store  →  Service token  →  Http service | InMemory service  →  Map + DTO
                                                        |
                          interceptors (request id → auth token → errors)
```

- **Page:** shows data and passes clicks to its store.
- **Store:** page state in signals (loading, search, sort, page, saving, errors).
- **Service token:** an abstract class that picks the Http or InMemory service from the mode.
- **Http service:** the only place that knows URLs and DTOs.
- **InMemory service:** the same methods and rules on sample data.
- **Map:** converts server JSON to view models (dates, enums, trimmed text) and back.
- **Interceptors:** add `X-Request-Id`, add the Bearer token, and turn every error into one `ApiError`.
- **Auth:** `SessionService` keeps the logged-in user and token; `authGuard` protects pages.

## 7. Project Structure

### backend/

```text
backend/
├── .mvn/
├── src/
│   ├── main/
│   │   ├── java/com/library/manager/
│   │   │   ├── LibraryManagerApplication.java
│   │   │   ├── config/
│   │   │   │   ├── AdminUserSeeder.java
│   │   │   │   ├── ClockConfig.java
│   │   │   │   ├── JpaAuditingConfig.java
│   │   │   │   ├── JwtProperties.java
│   │   │   │   ├── LoanProperties.java
│   │   │   │   └── RequestIdFilter.java
│   │   │   ├── controller/
│   │   │   │   ├── AuthController.java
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
│   │   │   │   │   ├── LoginRequest.java
│   │   │   │   │   ├── PatchMemberRequest.java
│   │   │   │   │   └── UpdateMemberRequest.java
│   │   │   │   └── response/
│   │   │   │       ├── ApiResponse.java
│   │   │   │       ├── BookResponse.java
│   │   │   │       ├── CategoryResponse.java
│   │   │   │       ├── CurrentUserResponse.java
│   │   │   │       ├── LoanResponse.java
│   │   │   │       ├── LoginResponse.java
│   │   │   │       ├── MemberResponse.java
│   │   │   │       └── PageResponse.java
│   │   │   ├── entity/
│   │   │   │   ├── AppUser.java
│   │   │   │   ├── BaseEntity.java
│   │   │   │   ├── Book.java
│   │   │   │   ├── Category.java
│   │   │   │   ├── Loan.java
│   │   │   │   ├── LoanStatus.java
│   │   │   │   ├── Member.java
│   │   │   │   ├── MemberStatus.java
│   │   │   │   └── Role.java
│   │   │   ├── exception/
│   │   │   │   ├── ApiError.java
│   │   │   │   ├── ApiException.java
│   │   │   │   ├── BusinessRuleException.java
│   │   │   │   ├── DuplicateResourceException.java
│   │   │   │   ├── ErrorCode.java
│   │   │   │   ├── GlobalExceptionHandler.java
│   │   │   │   ├── InvalidCredentialsException.java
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
│   │       │   ├── V3__create_loans.sql
│   │       │   └── V4__create_users.sql
│   │       ├── application.yml
│   │       ├── application-dev.yml
│   │       ├── application-prod.yml
│   │       └── application-test.yml
│   └── test/java/com/library/manager/
│       └── LibraryManagerApplicationTests.java
├── Dockerfile
├── .dockerignore
├── mvnw
├── mvnw.cmd
└── pom.xml
```

### frontend/

```text
frontend/
├── angular.json            build/serve settings ("local" = real API + proxy, "deploy" = Vercel)
├── proxy.conf.json         /api → http://localhost:8080 (local only)
├── vercel.json             Vercel build settings + /api → Render rewrite
├── package.json            npm start, npm run start:local, test, lint, build
└── src/
    ├── main.ts
    ├── styles.scss         design system (colours, buttons, tables, cards, login page)
    ├── environments/
    │   ├── environment.ts          apiMode 'memory' (sample data)
    │   ├── environment.local.ts    apiMode 'http'   (local API through the proxy)
    │   └── environment.deploy.ts   apiMode 'http'   (deployed API through Vercel)
    ├── testing/            test helpers + fixtures (fake server answers)
    └── app/
        ├── app.config.ts   router, HttpClient, interceptors, mode
        ├── app.routes.ts   lazy-loaded features, login route, guards
        ├── app.ts / app.html / app.scss   sidebar layout, user box, toasts
        ├── dto/            server JSON shapes (including auth.dto.ts)
        ├── core/
        │   ├── auth/           auth-api, http/in-memory auth, session service,
        │   │                   auth interceptor, auth guard (+ tests)
        │   ├── services/       paging, dates, errors, toasts, load/list/save helpers, keys
        │   ├── interceptors/   request id + error handling
        │   ├── components/     load-failed box, pager
        │   └── seed/           sample data for memory mode
        └── features/
            ├── auth/       login page
            ├── members/    list, form, detail pages + store + services + map
            ├── books/      list, form pages + store + services + map
            ├── categories/ page + store + services
            └── loans/      issue + return pages + stores + services
```

Each feature folder has the same layout: `components/` (pages), `services/` (store, service token, Http service, InMemory service, map, tests) and a `*.routes.ts` file.

## 8. Database Design

| Table | Purpose |
|---|---|
| `members` | Member information |
| `books` | Book details and inventory |
| `categories` | Book categories |
| `book_categories` | Book ↔ category mapping |
| `loans` | Issue and return records |
| `users` | Login accounts: username, BCrypt password hash, role (`ADMIN` / `LIBRARIAN`), enabled |

### BaseEntity

Shared audit fields on every table:

- `id`
- `createdAt`
- `updatedAt`
- `createdBy` (the logged-in username, or `system`)
- `updatedBy`
- `isDeleted` (soft delete)

### JPA Relationships

- Member → Loan: `@OneToMany`
- Loan → Member: `@ManyToOne`
- Loan → Book: `@ManyToOne`
- Book ↔ Category: `@ManyToMany`

Relationships use LAZY fetching. Database integrity is kept with primary keys, foreign keys, unique constraints, check constraints and indexes.

## 9. REST API

Base URL: `/api/v1`

Every endpoint except `/auth/login` needs the header `Authorization: Bearer <token>`.

### Endpoints

| Method | Endpoint | Operation | Who |
|---|---|---|---|
| POST | `/auth/login` | Log in, get a JWT | Everyone |
| GET | `/auth/me` | Current user and role | Logged in |
| POST | `/members` | Create member | Admin |
| GET | `/members` | List members (`?q=` name/email/phone, `page`, `size`, `sort`) | Logged in |
| GET | `/members/{id}` | Get member | Logged in |
| PUT | `/members/{id}` | Full update | Admin |
| PATCH | `/members/{id}` | Partial update | Admin |
| DELETE | `/members/{id}` | Soft delete (409 if the member holds books) | Admin |
| GET | `/members/{id}/loans` | Loan history (`?status=ISSUED` for books held now) | Logged in |
| POST | `/books` | Create book | Admin |
| GET | `/books` | List books (`?q=` title/author, `?available=true`, `page`, `size`, `sort`) | Logged in |
| GET | `/books/{id}` | Get book | Logged in |
| PUT | `/books/{id}` | Update book | Admin |
| DELETE | `/books/{id}` | Soft delete (409 if copies are on loan) | Admin |
| PUT | `/books/{id}/categories` | Assign categories | Admin |
| POST | `/categories` | Create category | Admin |
| GET | `/categories` | List categories | Logged in |
| POST | `/loans` | Issue book (`{ memberId, bookId }`) | Admin, Librarian |
| POST | `/loans/{id}/return` | Return book | Admin, Librarian |
| GET | `/loans/{id}` | Get loan | Logged in |

### Response format

Every successful response is wrapped in one format:

```json
{
  "success": true,
  "message": "Book issued successfully",
  "data": { "...": "..." },
  "timestamp": "2026-12-13T10:20:39.793Z"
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
    "expiresAt": "2026-12-13T11:20:39Z",
    "username": "admin",
    "role": "ADMIN"
  },
  "timestamp": "2026-12-13T10:20:39.793Z"
}
```

`DELETE` returns `204 No Content` with no body. `POST` create endpoints return `201 Created` with a `Location` header.

Errors use one shape:

```json
{
  "timestamp": "2026-12-13T10:30:00.000Z",
  "status": 409,
  "error": "Conflict",
  "code": "LOAN_LIMIT_REACHED",
  "message": "Member 1 already holds 3 books",
  "path": "/api/v1/loans",
  "fieldErrors": []
}
```

Clients switch on `code`; `message` is for people. Every response carries an `X-Request-Id` header that also appears in the server logs.

## 10. Validation and Exception Handling

Jakarta Bean Validation: `@Valid`, `@NotBlank`, `@NotNull`, `@Email`, `@Size`, `@Pattern`, `@Positive`.

Custom exceptions:

- `ResourceNotFoundException`
- `DuplicateResourceException`
- `BusinessRuleException`
- `InvalidRequestException`
- `InvalidCredentialsException`

A central `@RestControllerAdvice` (`GlobalExceptionHandler`) turns every exception into the error shape above. Security errors use the same shape:

| Status | Code | When |
|---|---|---|
| 401 | `BAD_CREDENTIALS` | Wrong username or password |
| 401 | `UNAUTHORIZED` | No token, or a bad token |
| 401 | `TOKEN_EXPIRED` | Token older than 60 minutes |
| 403 | `FORBIDDEN` | Logged in, but the role may not do this |

HTTP status codes: `200`, `201`, `204`, `400`, `401`, `403`, `404`, `405`, `409` and `500`.

## 11. Transactions and Performance

- `@Transactional` on issue and return; rollback if any step fails.
- Pessimistic row locks (`PESSIMISTIC_WRITE`) on the member, book and loan while issuing or returning, so two requests cannot take the last copy or pass the 3-book limit at the same time.
- Pagination and sorting on every list; sorting is allowed only on known fields (`SortGuard`, `INVALID_SORT_FIELD`).
- `JOIN FETCH` queries (with a separate `countQuery` for paging) and `@BatchSize` to avoid N+1 queries.
- `open-in-view` is off; explicit fetching and DTO mapping avoid unexpected lazy loading.

## 12. Database Migrations and Profiles

Flyway manages schema changes through versioned SQL files:

```text
backend/src/main/resources/db/migration/
├── V1__create_members.sql
├── V2__create_books_and_categories.sql
├── V3__create_loans.sql
└── V4__create_users.sql
```

| File | Purpose |
|---|---|
| `application.yml` | Shared configuration (loan rules, JWT settings) |
| `application-dev.yml` | Local development (local PostgreSQL) |
| `application-test.yml` | Automated tests |
| `application-prod.yml` | Production (all connection details from environment variables, no defaults) |

**Secrets are never written in committed files.** They come only from environment variables:

| Variable | Purpose |
|---|---|
| `DB_URL`, `DB_USERNAME` | Database connection (production) |
| `DB_PASSWORD` | Database password |
| `JWT_SECRET` | Key that signs the tokens (at least 32 random characters) |
| `ADMIN_PASSWORD` | Password for the `admin` account, used on first start |
| `LIBRARIAN_PASSWORD` | Password for the `librarian` account, used on first start |
| `JWT_EXPIRATION_MINUTES` | Optional, default 60 |
| `SPRING_PROFILES_ACTIVE` | `prod` on the server |

## 13. Logging and Testing

**Logging:** SLF4J with DEBUG, INFO, WARN and ERROR levels. Logs carry ids only; there is no `System.out.println`, and no passwords, tokens, emails or phone numbers.

**Backend tests** cover:

- Member and book CRUD.
- Validation and duplicate checks.
- Loan limits and book availability.
- Issue and return, and fine calculation.
- Transaction rollback and database constraints.
- N+1 query regression.
- Pagination and sorting.

```powershell
cd backend
.\mvnw test
```

**Frontend tests** (Vitest, 20 test files, 96 tests) cover:

- Http services: correct URL, method, params and body, and mapping of answers and errors.
- InMemory services: the same business rules and error codes as the backend.
- Interceptors: request id, `ApiError`, `NETWORK` when the backend is down, Bearer token added, logout on 401, no logout on 403.
- Login: right and wrong password, roles, expired session dropped, logout.
- Route guard: a logged-out user is sent to `/login?returnUrl=…`.
- Stores: search debounce and cancel, one request per click, where errors are shown.

```powershell
cd frontend
npm test
npm run lint
npm run build
```

## 14. Getting Started (Local)

### Prerequisites

- JDK 17
- PostgreSQL
- Node.js (LTS) and npm
- Git
- Visual Studio Code

### Clone the repository

```powershell
git clone https://github.com/Ridafarhin590/library-manager.git
cd library-manager
```

### Create the database

```sql
CREATE DATABASE library_dev;
```

`application-dev.yml` connects to `jdbc:postgresql://localhost:5432/library_dev` as `postgres`. The password is read only from the `DB_PASSWORD` environment variable.

### Run the backend (terminal 1)

Create `backend/run-local.ps1`. It is git-ignored; never commit it.

```powershell
$env:DB_PASSWORD        = "your-local-db-password"
$env:JWT_SECRET         = "a-random-string-of-at-least-32-characters"
$env:ADMIN_PASSWORD     = "choose-admin-password"
$env:LIBRARIAN_PASSWORD = "choose-librarian-password"
.\mvnw.cmd spring-boot:run
```

Make a random JWT secret with:

```powershell
$b = New-Object byte[] 32; [System.Security.Cryptography.RandomNumberGenerator]::Fill($b); [Convert]::ToBase64String($b)
```

Then run it:

```powershell
cd backend
.\run-local.ps1
```

Wait for `Started LibraryManagerApplication`. The API runs on `http://localhost:8080`. Flyway creates the tables on first start, and the backend creates the `admin` and `librarian` accounts with the passwords from the environment variables. To reset a password, delete that row from `users` and restart.

Useful backend commands:

```powershell
cd backend
.\mvnw clean
.\mvnw compile
.\mvnw test
.\mvnw package
.\mvnw spring-boot:run
```

### Run the frontend (terminal 2)

```powershell
cd frontend
npm install
npm start               # sample data, no backend  → http://localhost:4200
npm run start:local     # real API on :8080 through the proxy → http://localhost:4200
```

| Command | Mode | Backend needed | Login |
|---|---|---|---|
| `npm start` | memory: in-memory services, sample data | No | `admin / admin123`, `librarian / librarian123` (sample accounts only) |
| `npm run start:local` | http: real API through the proxy | Yes, on localhost:8080 | `admin` / `librarian` with the passwords from `run-local.ps1` |

In sample-data mode the sidebar shows an orange **Sample data (no backend)** badge, so it is always clear when the data is not real.

## 15. Deployment

The app is deployed on three free services:

| Part | Service | How |
|---|---|---|
| Database | **Neon** | Managed PostgreSQL (Singapore region). Flyway creates the tables on the first backend start. |
| Backend | **Render** | Docker web service built from `backend/Dockerfile`, root directory `backend`, profile `prod`. |
| Frontend | **Vercel** | Root directory `frontend`, built with `npx ng build --configuration deploy`. |

### Backend on Render

- `backend/Dockerfile` builds the jar with Maven in one stage and runs it on a small Java 17 JRE image as a non-root user.
- `backend/.dockerignore` keeps build output and local secret files out of the image.
- Environment variables are set in **Render → Environment** (never in the repository): `SPRING_PROFILES_ACTIVE=prod`, `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `ADMIN_PASSWORD`, `LIBRARIAN_PASSWORD`.
- Every push to `main` redeploys the backend automatically.

### Frontend on Vercel

- The `deploy` build uses `environment.deploy.ts` (`apiMode: 'http'`, `apiBaseUrl: '/api'`).
- `frontend/vercel.json`:
  - forwards `/api/*` to the Render backend, so the browser never calls Render directly and no CORS setup is needed;
  - sends every other URL to `index.html`, so refreshing a page like `/books` works.
- No environment variables are needed on Vercel.
- Every push to `main` redeploys the frontend automatically.

### Changing a login password in production

1. Change `ADMIN_PASSWORD` or `LIBRARIAN_PASSWORD` in Render → Environment.
2. In the Neon SQL Editor, delete the old account: `DELETE FROM users WHERE username = 'admin';`
3. Restart the Render service. The account is created again with the new password.

## 16. Git Workflow

The project follows feature-based development with separate branches and pull requests.

Example branches:

```text
feature/member-management
feature/book-management
feature/issue-return
feature/admin-panel
feature/jwt-auth
chore/separate-backend-frontend
```

Example commands:

```powershell
git switch main
git pull origin main
git switch -c feature/member-management

git add .
git commit -m "feat: add member management APIs"
git push -u origin feature/member-management
```

Create one pull request per feature and request code review. Include the lint, test and build output in the pull request.

Before every commit, check `git status`: `run-local.ps1`, `run-neon.ps1`, `.jwt-secret` and any file with a password must never appear.

## 17. Project Outcomes

This project demonstrates practical knowledge of:

- Java and OOP.
- Spring Boot and REST API design.
- Spring Security, JWT and role-based access.
- JPA, Hibernate, PostgreSQL and Flyway.
- DTOs, validation and consistent error handling.
- Transactions, locking and concurrency.
- Pagination and query optimization (N+1).
- Angular with standalone components, signals, RxJS, guards and interceptors.
- Layered frontend architecture with a switchable data source.
- Unit and integration testing.
- Docker and cloud deployment (Vercel, Render, Neon).
- Git and GitHub collaboration.
- Clean code and secret management.

---

| | |
|---|---|
| **Project** | Library Management System |
| **Assignment Brief** | Senior Ayush Sir |
| **Backend** | Java 17 + Spring Boot 3.3.5 + Spring Security (JWT) + PostgreSQL + Maven |
| **Frontend** | Angular 22 + TypeScript |
| **Deployment** | Vercel (frontend) · Render (backend) · Neon (database) |
| **Architecture** | Security filter → Controller → Service → Repository (backend); Page → Store → Service → Map (frontend) |
