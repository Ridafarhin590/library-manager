# Library Management System

A full-stack library application: a **Spring Boot REST API** (Java 17, Spring Boot 3.3.5, Spring Data JPA, Hibernate, PostgreSQL, Flyway) and an **Angular admin panel** that uses it.

This project is developed as an internship assignment based on the requirements provided by **Senior Ayush Sir**. It demonstrates practical backend and frontend development, clean layered architecture, database management, business rules, testing, and software engineering best practices.

## 1. Project Overview

The Library Management System manages library members, books, categories, and book borrowing.

- The **backend** provides APIs to register members, manage books and categories, issue and return books, calculate late fines, and keep loan history.
- The **frontend** is an admin panel where a librarian does all of this from the browser. It can run on sample data with no backend, or against the real API.

## 2. Repository Layout

The repository holds two separate apps:

| Folder | What | Port |
|---|---|---|
| `backend/` | Spring Boot REST API + PostgreSQL (Flyway) | 8080 |
| `frontend/` | Angular admin panel | 4200 |

```text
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
| Maven (wrapper `mvnw`) | Build and dependency management |
| Spring Web | REST API development |
| Spring Data JPA + Hibernate | Database access and ORM |
| PostgreSQL | Relational database |
| Flyway | Database migrations |
| Jakarta Validation | Input validation |
| Lombok | Boilerplate reduction |

### Frontend

| Technology | Purpose |
|---|---|
| Angular 22 | Standalone components, zoneless change detection, OnPush |
| TypeScript (strict) | Typed code |
| Signals (`signal`, `computed`, `linkedSignal`) | Page state |
| RxJS | HTTP calls, debounce, cancelling old requests |
| Reactive Forms | Forms and validation |
| Vitest | Unit tests |
| ESLint (angular-eslint) | Code quality |

## 4. Key Features

### Member Management
- Create, view, update (PUT), partially update (PATCH) and soft delete members.
- Search by name, email or phone (`?q=`), with pagination and sorting.
- Unique email validation (case-insensitive).
- A member who still holds books cannot be deleted.

### Book Management
- Add, view, update and soft delete books.
- Search by title or author (`?q=`), pagination and sorting.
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
- Pages: Members (list, add/edit, profile with loans), Books (list, add/edit, categories), Categories, Issue a book, Return a book.
- Two modes: **sample data** (no backend) or **live API**.
- Search waits 300 ms after typing and cancels the older request.
- One request per Save click (no double submit).
- Field errors are shown under the input; business errors near the button; other errors as a toast.
- Loading, empty and failed states with **Try again**.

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

**Fine calculation:**

```text
Late Days = Days between due date and return date (0 if returned on or before the due date)

Fine = Late Days × ₹5
```

`BigDecimal` is used for accurate money calculations.

## 6. Application Architecture

### Backend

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

Controllers contain no business logic, and entities are never returned directly from the API.

### Frontend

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
backend/
├── .mvn/
├── src/
│   ├── main/
│   │   ├── java/com/library/manager/
│   │   │   ├── LibraryManagerApplication.java
│   │   │   ├── config/
│   │   │   │   ├── ClockConfig.java
│   │   │   │   ├── JpaAuditingConfig.java
│   │   │   │   ├── LoanProperties.java
│   │   │   │   └── RequestIdFilter.java
│   │   │   ├── controller/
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
│   │   │   │   │   ├── PatchMemberRequest.java
│   │   │   │   │   └── UpdateMemberRequest.java
│   │   │   │   └── response/
│   │   │   │       ├── ApiResponse.java
│   │   │   │       ├── BookResponse.java
│   │   │   │       ├── CategoryResponse.java
│   │   │   │       ├── LoanResponse.java
│   │   │   │       ├── MemberResponse.java
│   │   │   │       └── PageResponse.java
│   │   │   ├── entity/
│   │   │   │   ├── BaseEntity.java
│   │   │   │   ├── Book.java
│   │   │   │   ├── Category.java
│   │   │   │   ├── Loan.java
│   │   │   │   ├── LoanStatus.java
│   │   │   │   ├── Member.java
│   │   │   │   └── MemberStatus.java
│   │   │   ├── exception/
│   │   │   │   ├── ApiError.java
│   │   │   │   ├── ApiException.java
│   │   │   │   ├── BusinessRuleException.java
│   │   │   │   ├── DuplicateResourceException.java
│   │   │   │   ├── ErrorCode.java
│   │   │   │   ├── GlobalExceptionHandler.java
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
│   │   │   │   └── MemberRepository.java
│   │   │   ├── service/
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
│   │       │   └── V3__create_loans.sql
│   │       ├── application.yml
│   │       ├── application-dev.yml
│   │       ├── application-prod.yml
│   │       └── application-test.yml
│   └── test/java/com/library/manager/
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
```

## 8. Database Design

Main database tables:

| Table | Purpose |
|---|---|
| `members` | Member information |
| `books` | Book details and inventory |
| `categories` | Book categories |
| `loans` | Issue and return records |
| `book_categories` | Book-category mapping |

### BaseEntity

Shared audit fields:

- id
- createdAt
- updatedAt
- createdBy
- updatedBy
- isDeleted (soft delete)

### JPA Relationships

- Member → Loan: `@OneToMany`
- Loan → Member: `@ManyToOne`
- Loan → Book: `@ManyToOne`
- Book ↔ Category: `@ManyToMany`

Relationships use LAZY fetching. Database integrity is kept with primary keys, foreign keys, unique constraints, check constraints, and indexes.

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

## 10. Validation and Exception Handling

Uses Jakarta Bean Validation: `@Valid`, `@NotBlank`, `@NotNull`, `@Email`, `@Size`, `@Pattern`, `@Positive`.

Custom exceptions:

- `ResourceNotFoundException`
- `DuplicateResourceException`
- `BusinessRuleException`
- `InvalidRequestException`

A central `@RestControllerAdvice` (`GlobalExceptionHandler`) turns every exception into the error shape above.

HTTP status codes: `200`, `201`, `204`, `400`, `404`, `405`, `409`, and `500`.

## 11. Transactions and Performance

- `@Transactional` on issue and return; rollback if any step fails.
- Pessimistic row locks (`SELECT ... FOR UPDATE`) on the member and book while issuing or returning, so two requests cannot take the last copy or pass the 3-book limit at the same time.
- Pagination and sorting on every list; sorting is allowed only on known fields (`SortGuard`, `INVALID_SORT_FIELD`).
- `JOIN FETCH` queries (with a separate `countQuery` for paging) and `@BatchSize` to avoid N+1 queries.
- Explicit fetching and DTO mapping to avoid unexpected lazy loading.

## 12. Database Migrations and Profiles

Flyway manages schema changes through versioned SQL files:

```text
backend/src/main/resources/db/migration/
├── V1__create_members.sql
├── V2__create_books_and_categories.sql
└── V3__create_loans.sql
```

| File | Purpose |
|---|---|
| `application.yml` | Shared configuration (including loan rules) |
| `application-dev.yml` | Local development |
| `application-test.yml` | Automated tests |
| `application-prod.yml` | Production |

The database password is read only from the `DB_PASSWORD` environment variable. Passwords and credentials are never committed to source files.

## 13. Logging and Testing

**Logging:** SLF4J with DEBUG, INFO, WARN and ERROR levels. Logs carry ids only; no `System.out.println`, passwords, tokens, emails or phone numbers.

**Backend tests** cover:
- Member and book CRUD.
- Validation and duplicate checks.
- Loan limits and book availability.
- Issue and return, fine calculation.
- Transaction rollback and database constraints.
- N+1 query regression.
- Pagination and sorting.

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
```

## 14. Getting Started

### Prerequisites
- JDK 17
- Node.js and npm
- PostgreSQL
- Git
- Visual Studio Code

### Clone the repository

```bash
git clone https://github.com/Ridafarhin590/library-manager.git
cd library-manager
```

### Create the database

```sql
CREATE DATABASE library_dev;
```

### Run the backend (terminal 1)

```powershell
cd backend
$env:DB_PASSWORD="your-local-password"
.\mvnw spring-boot:run
```

Wait for `Started LibraryManagerApplication`. The API runs on `http://localhost:8080`. Flyway creates the tables on first start.

### Run the frontend (terminal 2)

```powershell
cd frontend
npm install
ng serve                          # sample data, no backend → http://localhost:4200
ng serve --configuration local    # real API on :8080 through the proxy → http://localhost:4200
```

| Command | Mode | Backend needed |
|---|---|---|
| `ng serve` (`npm start`) | memory: in-memory services, sample data | No |
| `ng serve --configuration local` (`npm run start:local`) | http: real API through the proxy | Yes, on localhost:8080 |

The sidebar shows which mode is running: 🟠 *Sample data (no backend)* or 🟢 *Live API (localhost:8080)*.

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

The project follows feature-based development with separate branches and pull requests.

Example branches:

```text
feature/member-management
feature/book-management
feature/issue-return
feature/admin-panel
chore/separate-backend-frontend
```

Example commands:

```bash
git switch main
git pull origin main
git switch -c feature/member-management

git add .
git commit -m "feat: add member management APIs"
git push -u origin feature/member-management
```

Create one pull request per feature and request code review. Include the lint, test and build output in the pull request.

## 16. Project Outcomes

This project demonstrates practical knowledge of:

- Java and OOP.
- Spring Boot and REST API design.
- JPA, Hibernate, PostgreSQL and Flyway.
- DTOs, validation and consistent error handling.
- Transactions, locking and concurrency.
- Pagination and query optimization (N+1).
- Angular with standalone components, signals and RxJS.
- Layered frontend architecture with a switchable data source.
- Unit and integration testing.
- Git and GitHub collaboration.
- Clean code and layered architecture.

---

**Project:** Library Management System
**Assignment Brief:** Senior Ayush Sir
**Backend:** Java 17 + Spring Boot 3.3.5 + PostgreSQL + Maven
**Frontend:** Angular 22 + TypeScript
**Architecture:** Controller → Service → Repository (backend), Page → Store → Service → Map (frontend)
