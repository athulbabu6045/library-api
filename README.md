# Library Book Management API

A backend REST API for a small library, built with **NestJS**, **TypeORM** and **Supabase (PostgreSQL)**. It has two types of users, librarians and members, with JWT authentication and role-based access control.

## Tech stack

- [NestJS](https://nestjs.com/) (TypeScript)
- [TypeORM](https://typeorm.io/) with PostgreSQL
- [Supabase](https://supabase.com/) as the hosted Postgres database
- JWT authentication (`@nestjs/jwt`)
- Password hashing with `bcryptjs`
- Request validation with `class-validator` and `class-transformer`

## Features

- Register and log in (registration always creates a member)
- JWT authentication and role-based authorization (librarian or member)
- Add, list, view, update and delete books
- Duplicate ISBNs are rejected
- Borrow and return books
- Input validation, with unknown fields rejected
- CORS enabled for the frontend origin

## Roles and permissions

| Action | Librarian | Member |
|---|---|---|
| Add, update and delete books | Yes | No |
| List books and view one book | Yes | Yes |
| Borrow a book | No | Yes |
| Return a book | Yes (any book) | Only one they borrowed |

## API endpoints

| Method | Endpoint | Who can use it |
|---|---|---|
| POST | `/auth/register` | Anyone |
| POST | `/auth/login` | Anyone |
| POST | `/books` | Librarian |
| GET | `/books` | Logged-in users |
| GET | `/books/:id` | Logged-in users |
| PATCH | `/books/:id` | Librarian |
| DELETE | `/books/:id` | Librarian |
| PATCH | `/books/:id/borrow` | Member |
| PATCH | `/books/:id/return` | Librarian, or the member who borrowed it |

Send the token from login on protected routes:

```
Authorization: Bearer <token>
```

### Borrow and return rules

- A book that is already borrowed cannot be borrowed again (`409`).
- A book that is not borrowed cannot be returned (`409`).
- A member who tries to return a book borrowed by someone else gets `403`.
- `available` and `borrowedBy` change only through borrow and return. Clients cannot set them directly.

## Data model

**User:** `id` (UUID), `name`, `email` (unique), `password` (hashed), `role` (`librarian` or `member`)

**Book:** `id` (UUID), `title`, `author`, `isbn` (unique), `price`, `available` (default `true`), `borrowedBy` (link to a user, empty until borrowed)

## Validation rules

- Name, title, author and ISBN cannot be empty
- Email must be a valid format
- Password must be at least 8 characters
- Price must be a number, 0 or more
- Unknown fields are rejected
- Book IDs must be valid UUIDs

## Getting started

### Prerequisites

- Node.js 18 or later
- A Supabase project (the free tier is fine)

### 1. Clone and install

```bash
git clone <your-repo-url>
cd library-api
npm install
```

### 2. Configure environment variables

Copy the example file and fill in your own values:

```bash
cp .env.example .env
```

```
DATABASE_URL=your-supabase-session-pooler-connection-string
JWT_SECRET=a-long-random-string
FRONTEND_URL=http://localhost:5173
```

- **`DATABASE_URL`:** in the Supabase dashboard, click **Connect**, open the **Direct** tab and copy the **Session pooler** connection string. Replace the password placeholder with your database password. URL-encode special characters in the password (for example `@` becomes `%40`).
- **`JWT_SECRET`:** generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

- **`FRONTEND_URL`:** the address of the frontend that is allowed to call this API (CORS). It defaults to `http://localhost:5173` if not set.

Never commit `.env`. Make sure it is listed in `.gitignore`.

### 3. Run the app

```bash
npm run start:dev
```

The API runs at `http://localhost:3000`. The `users` and `books` tables are created automatically on first start.

> `synchronize: true` is enabled in the TypeORM config for development convenience. Turn it off and use migrations for production.

### 4. Secure the tables

Supabase can expose tables in the `public` schema through its own API, so enable row level security on each table. Run this once in the Supabase **SQL Editor**:

```sql
alter table public.users enable row level security;
alter table public.books enable row level security;
```

The NestJS app is not affected, because it connects directly to the database.

### 5. Create a librarian account

Librarians are never created through the API. Register a normal account with `POST /auth/register`, then promote it in the Supabase **SQL Editor**:

```sql
update public.users
set role = 'librarian'
where email = 'librarian@example.com';
```

Log in again after promoting, because the role is stored inside the token.

## Testing with Postman

Import `Library-API-Final.postman_collection.json`, then:

1. Open the collection's **Variables** tab and set the email and password for three accounts: a member, a second member, and the librarian. The librarian must already be promoted in the database (step 5).
2. Run the **Auth** folder first. It registers the members and saves all three tokens automatically.
3. Run the **Books** folder from top to bottom. The order matters: it creates books, then tests borrow, return and delete.

If your test books already exist in the database, delete them first, or the create requests will return `409`.

## Project structure

```
src/
├── auth/          register, login, JWT guard, roles guard, @Roles() decorator
├── users/         user entity and service
├── books/         book entity, DTOs, controller, service
├── app.module.ts
└── main.ts        global validation pipe and CORS
```

## Scripts

| Command | What it does |
|---|---|
| `npm run start:dev` | Run with auto-reload (development) |
| `npm run build` | Compile the project |
| `npm run start:prod` | Run the compiled build |