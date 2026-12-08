# Library Management System

A RESTful backend application developed using **Java 17, Spring Boot 3.3.5, Spring Data JPA, Hibernate, PostgreSQL, and Flyway**.

This project is developed as an internship assignment based on the requirements provided by **Senior Ayush Sir**. It demonstrates practical backend development, clean architecture, database management, business logic implementation, and software engineering best practices.

## 1. Project Overview

The Library Management System manages library members, books, categories, and book borrowing operations.

The application provides APIs to register members, manage books, issue and return books, calculate late fines, and maintain loan history.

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

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| Java 17 | Programming language |
| Spring Boot 3.3.5 | Backend framework |
| Maven | Build and dependency management |
| Spring Web | REST API development |
| Spring Data JPA | Database operations |
| Hibernate | ORM |
| PostgreSQL | Relational database |
| Flyway | Database migrations |
| Jakarta Validation | Input validation |
| Lombok | Boilerplate reduction |


## 4. Key Features

### Member Management
- Create and view members.
- Pagination for member listing.
- Retrieve member details by ID.
- Full update using PUT.
- Partial update using PATCH.
- Soft delete members.
- Unique email validation.

### Book Management
- Add, view, update, and delete books.
- Pagination and sorting.
- Search by title and author.
- Track total and available copies.
- Assign multiple categories.
- Unique ISBN validation.

### Category Management
- Create and view categories.
- Assign one or more categories to books.
- Many-to-many relationship between books and categories.

### Book Issue and Return
- Issue books to eligible members.
- Return issued books.
- View active loans and loan history.
- Calculate late-return fines.
- Automatically update available book copies.

## 5. Business Rules

All business rules are implemented in the **Service Layer**.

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

**Fine calculation:**

```text
Late Days = Days between due date and return date

Fine = Late Days × ₹5
```

`BigDecimal` is used for accurate monetary calculations.

## 6. Application Architecture

The project follows a layered architecture:

```text
        Client / Postman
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

- **Controller:** Handles HTTP requests and responses.
- **Service:** Implements business rules and transactions.
- **Repository:** Handles database operations.
- **DTO:** Separates request and response objects from entities.
- **Mapper:** Converts entities into DTOs.
- **Exception:** Handles application errors consistently.

Controllers contain no business logic, and entities are never returned directly from APIs.

## 7. Project Structure (backend/)

```text


backend/
│
├── .mvn/
│
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/
│   │   │       └── library/
│   │   │           └── manager/
│   │   │               │
│   │   │               ├── LibraryManagerApplication.java
│   │   │               │
│   │   │               ├── config/
│   │   │               │   ├── ClockConfig.java
│   │   │               │   ├── JpaAuditingConfig.java
│   │   │               │   └── LoanProperties.java
│   │   │               │
│   │   │               ├── controller/
│   │   │               │   ├── BookController.java
│   │   │               │   ├── CategoryController.java
│   │   │               │   ├── LoanController.java
│   │   │               │   ├── LocationHeader.java
│   │   │               │   └── MemberController.java
│   │   │               │
│   │   │               ├── dto/
│   │   │               │   ├── request/
│   │   │               │   │   ├── AssignCategoriesRequest.java
│   │   │               │   │   ├── BookRequest.java
│   │   │               │   │   ├── CategoryRequest.java
│   │   │               │   │   ├── CreateMemberRequest.java
│   │   │               │   │   ├── IssueBookRequest.java
│   │   │               │   │   ├── PatchMemberRequest.java
│   │   │               │   │   └── UpdateMemberRequest.java
│   │   │               │   │
│   │   │               │   └── response/
│   │   │               │       ├── BookResponse.java
│   │   │               │       ├── CategoryResponse.java
│   │   │               │       ├── LoanResponse.java
│   │   │               │       ├── MemberResponse.java
│   │   │               │       ├── PageResponse.java
│   │   │               │       └── ValidationPatterns.java
│   │   │               │
│   │   │               ├── entity/
│   │   │               │   ├── BaseEntity.java
│   │   │               │   ├── Book.java
│   │   │               │   ├── Category.java
│   │   │               │   ├── Loan.java
│   │   │               │   ├── LoanStatus.java
│   │   │               │   ├── Member.java
│   │   │               │   └── MemberStatus.java
│   │   │               │
│   │   │               ├── exception/
│   │   │               │   ├── ApiError.java
│   │   │               │   ├── ApiException.java
│   │   │               │   ├── BusinessRuleException.java
│   │   │               │   ├── DuplicateResourceException.java
│   │   │               │   ├── ErrorCode.java
│   │   │               │   ├── GlobalExceptionHandler.java
│   │   │               │   ├── InvalidRequestException.java
│   │   │               │   └── ResourceNotFoundException.java
│   │   │               │
│   │   │               ├── mapper/
│   │   │               │   ├── BookMapper.java
│   │   │               │   ├── CategoryMapper.java
│   │   │               │   ├── LoanMapper.java
│   │   │               │   └── MemberMapper.java
│   │   │               │
│   │   │               ├── repository/
│   │   │               │   ├── BookRepository.java
│   │   │               │   ├── CategoryRepository.java
│   │   │               │   ├── LoanRepository.java
│   │   │               │   └── MemberRepository.java
│   │   │               │
│   │   │               ├── service/
│   │   │               │   ├── BookService.java
│   │   │               │   ├── CategoryService.java
│   │   │               │   ├── FineCalculator.java
│   │   │               │   ├── LoanService.java
│   │   │               │   └── MemberService.java
│   │   │               │
│   │   │               ├── support/
│   │   │               │   └── MutableClock.java
│   │   │               │
│   │   │               └── util/
│   │   │                   └── SortGuard.java
│   │   │
│   │   └── resources/
│   │       ├── db/
│   │       │   └── migration/
│   │       │       ├── V1__create_members.sql
│   │       │       ├── V2__create_books_and_categories.sql
│   │       │       └── V3__create_loans.sql
│   │       │
│   │       ├── static/
│   │       ├── templates/
│   │       ├── application.yml
│   │       ├── application-dev.yml
│   │       ├── application-prod.yml
│   │       └── application-test.yml
│   │
│   └── test/
│       └── java/
│           └── com/library/manager/
│               └── support/
│                   └── LibraryManagerApplicationTests.java
│
├── docker-compose.yml
├── HELP.md
├── mvnw
├── mvnw.cmd
└── pom.xml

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
- isDeleted

### JPA Relationships

- Member → Loan: `@OneToMany`
- Loan → Member: `@ManyToOne`
- Loan → Book: `@ManyToOne`
- Book ↔ Category: `@ManyToMany`

Relationships use LAZY fetching where appropriate.

Database integrity is maintained through primary keys, foreign keys, unique constraints, check constraints, and indexes.

## 9. REST API Endpoints

Base URL: `/api/v1`

The following is the intended API design; confirm exact paths against the implemented controllers.

| Method | Endpoint | Operation |
|---|---|---|
| POST | `/members` | Create member |
| GET | `/members` | List members |
| GET | `/members/{id}` | Get member |
| PUT | `/members/{id}` | Full update |
| PATCH | `/members/{id}` | Partial update |
| DELETE | `/members/{id}` | Soft delete |
| POST | `/books` | Create book |
| GET | `/books` | List/search books |
| GET | `/books/{id}` | Get book |
| PUT | `/books/{id}` | Update book |
| DELETE | `/books/{id}` | Soft delete |
| PUT | `/books/{id}/categories` | Assign categories |
| POST | `/categories` | Create category |
| GET | `/categories` | List categories |
| POST | `/loans` | Issue book |
| POST | `/loans/{id}/return` | Return book |
| GET | `/members/{memberId}/loans/active` | Active loans |
| GET | `/members/{memberId}/loans` | Loan history |

## 10. Validation and Exception Handling

Uses Jakarta Bean Validation:

- `@Valid`
- `@NotBlank`
- `@NotNull`
- `@Email`
- `@Size`
- `@Pattern`
- `@Positive`

Custom exceptions include:

- `ResourceNotFoundException`
- `DuplicateResourceException`
- `BusinessRuleException`
- `InvalidRequestException`

A central `@RestControllerAdvice` returns consistent JSON error responses.

HTTP status codes: `200`, `201`, `204`, `400`, `404`, `409`, and `500`.

## 11. Transactions and Performance

- `@Transactional` on issue and return service methods.
- Rollback if any operation fails.
- Locking/versioning to protect concurrent inventory updates.
- Pagination and sorting to prevent large responses.
- `@EntityGraph` and `@BatchSize` to address N+1 queries.
- Hibernate statistics and SQL logging for query analysis.
- Explicit fetching and DTO mapping to avoid unexpected lazy loading.

## 12. Database Migrations and Profiles

Flyway manages database schema changes through versioned SQL migration files.

```text
db/migration/
├── V1__create_members.sql
├── V2__create_books_and_categories.sql
└── V3__create_loans.sql
```

Configuration files:

| File | Purpose |
|---|---|
| `application.yml` | Shared configuration |
| `application-dev.yml` | Development |
| `application-test.yml` | Automated testing |
| `application-prod.yml` | Production |

Database passwords and credentials must come from environment variables or a secrets manager, never from committed source files.

If tests are intended to use H2, configure an H2 JDBC URL such as `jdbc:h2:mem:library_test;MODE=PostgreSQL`. H2 compatibility mode is not a complete substitute for PostgreSQL integration testing.

## 13. Logging and Testing

**Logging:** SLF4J with DEBUG, INFO, WARN, and ERROR levels. No `System.out.println`, passwords, or tokens in logs.

**Testing coverage:**
- Member and book CRUD.
- Validation and duplicate checks.
- Loan limits and book availability.
- Issue and return operations.
- Fine calculation.
- Transaction rollback.
- Database constraints.
- N+1 query regression.
- Pagination and sorting.

Run tests:

```bash
mvn test
```

## 14. Getting Started

### Prerequisites
- JDK 17
- Maven
- PostgreSQL
- Git
- Visual Studio Code

### Clone the repository

```bash
git clone https://github.com/Ridafarhin590/library-manager.git
cd library-manager
```

### Configure database

Create the database:

```sql
CREATE DATABASE library_dev;
```

Set environment variables in PowerShell:

```powershell
$env:DB_URL="jdbc:postgresql://localhost:5432/library_dev"
$env:DB_USERNAME="postgres"
$env:DB_PASSWORD="your-local-password"
```

Use the exact variable names configured in your active profile.

### Build and run the backend

```powershell
cd backend
$env:DB_PASSWORD="your-local-password"
.\mvnw spring-boot:run
```

### Run the frontend (Angular admin panel)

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

Frontend checks: `npm test`, `npm run lint`, `npm run build`.

Backend URL:

```text
http://localhost:8080
```

Useful commands:

```bash
mvn clean
mvn compile
mvn test
mvn package
mvn spring-boot:run
```

## 15. Git Workflow

The project follows feature-based development with separate branches and pull requests.

Example branches:

```text
feature/member-management
feature/book-management
feature/category-management
feature/issue-return
test/loan-service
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

Create one pull request per feature and request code review.

## 16. Project Outcomes

This project demonstrates practical knowledge of:

- Java and OOP.
- Spring Boot and REST APIs.
- JPA and Hibernate.
- PostgreSQL and Flyway.
- DTOs and validation.
- Exception handling.
- Transactions and concurrency.
- Pagination and query optimization.
- Unit and integration testing.
- Git and GitHub collaboration.
- Clean code and layered architecture.

---

**Project:** Library Management System  
**Assignment Brief:** Senior Ayush Sir
**Backend:** Java 17 + Spring Boot 3.3.5  
**Database:** PostgreSQL  
**Build Tool:** Maven  
**Architecture:** Controller → Service → Repository
