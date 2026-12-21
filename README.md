<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building effic# Library Book Management API

A backend REST API for a small library, built with **NestJS**, **TypeORM** and **Supabase (PostgreSQL)**. It has two types of users, librarians and members, with JWT authentication and role-based access control.

## Tech stack

- [NestJS](https://nestjs.com/) (TypeScript)
- [TypeORM](https://typeorm.io/) with PostgreSQL
- [Supabase](https://supabase.com/) as the hosted Postgres database
- JWT authentication (`@nestjs/jwt`)
- Password hashing with `bcryptjs`
- Request validation with `class-validator` and `class-transformer`

## Features and status

| Feature | Status |
|---|---|
| Register and log in | Implemented |
| JWT authentication and role guards | Implemented |
| Add, list, view, update and delete books | Implemented |
| Reject duplicate ISBN | Implemented |
| Input validation (unknown fields rejected) | Implemented |
| Borrow and return a book | Not built yet |
| CORS for the frontend origin | Not built yet |

## Roles and permissions

| Action | Librarian | Member |
|---|---|---|
| Add, update and delete books | Yes | No |
| List books and view one book | Yes | Yes |
| Borrow a book | No | Yes |
| Return a book | Yes | Only one they borrowed |

Registration always creates a **member**. Librarian accounts are created directly in the database (see below).

## API endpoints

| Method | Endpoint | Who can use it | Status |
|---|---|---|---|
| POST | `/auth/register` | Anyone | Implemented |
| POST | `/auth/login` | Anyone | Implemented |
| POST | `/books` | Librarian | Implemented |
| GET | `/books` | Logged-in users | Implemented |
| GET | `/books/:id` | Logged-in users | Implemented |
| PATCH | `/books/:id` | Librarian | Implemented |
| DELETE | `/books/:id` | Librarian | Implemented |
| PATCH | `/books/:id/borrow` | Member | Not built yet |
| PATCH | `/books/:id/return` | Librarian, or the member who borrowed it | Not built yet |

Send the token from login on protected routes:

```
Authorization: Bearer <token>
```

## Data model

**User:** `id` (UUID), `name`, `email` (unique), `password` (hashed), `role` (`librarian` or `member`)

**Book:** `id` (UUID), `title`, `author`, `isbn` (unique), `price`, `available` (default `true`), `borrowedBy` (empty until borrowed)

## Validation rules

- Name, title, author and ISBN cannot be empty
- Email must be a valid format
- Password must be at least 8 characters
- Price must be a number, 0 or more
- Unknown fields are rejected
- Book IDs must be valid UUIDs
- `available` and `borrowedBy` cannot be set by clients. They change only through borrow and return.

## Getting started

### Prerequisites

- Node.js 18 or later
- A Supabase project (free tier is fine)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```
DATABASE_URL=your-supabase-session-pooler-connection-string
JWT_SECRET=a-long-random-string
```

- **`DATABASE_URL`:** in the Supabase dashboard, click **Connect**, open the **Direct** tab and copy the **Session pooler** connection string. Replace the password placeholder with your database password. URL-encode special characters in the password (for example `@` becomes `%40`).
- **`JWT_SECRET`:** generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Never commit `.env`. Make sure it is listed in `.gitignore`.

### 3. Run the app

```bash
npm run start:dev
```

The API runs at `http://localhost:3000`. The tables (`users` and `books`) are created automatically on first start.

> `synchronize: true` is enabled in the TypeORM config for development convenience. Turn it off and use migrations for production.

### 4. Secure the tables

Supabase can expose tables in the `public` schema through its own API, so enable row level security on each table. Run this once in the Supabase **SQL Editor**:

```sql
alter table public.users enable row level security;
alter table public.books enable row level security;
```

The NestJS app is not affected, because it connects directly to the database.

### 5. Create a librarian account

Register a normal account through `POST /auth/register`, then promote it in the Supabase **SQL Editor**:

```sql
update public.users
set role = 'librarian'
where email = 'librarian@example.com';
```

Log in again after promoting, because the role is stored inside the token.

## Testing with Postman

Import `Library-API-Complete.postman_collection.json`, then:

1. Open the collection's **Variables** tab and set the member and librarian emails and passwords.
2. Run **Login (member)** and **Login (librarian)** first. They save the tokens automatically.
3. Run the **Books** folder from top to bottom.

## Project structure

```
src/
├── auth/          register, login, JWT guard, roles guard
├── users/         user entity and service
├── books/         book entity, DTOs, controller, service
├── app.module.ts
└── main.ts        global validation pipe
```

## Scripts

| Command | What it does |
|---|---|
| `npm run start:dev` | Run with auto-reload (development) |
| `npm run build` | Compile the project |
| `npm run start:prod` | Run the compiled build |ient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Observability

In production applications, observability is essential for understanding how your system behaves, detecting issues early, and maintaining reliable performance.

[NestJS Observe](https://observe.nestjs.com) automatically instruments your NestJS application, giving you deep visibility into your system with minimal setup:

- **Distributed tracing:** Follow requests across services and understand how they flow through your system.
- **Waterfall analysis:** Visualize request execution and identify slow operations, bottlenecks, and unexpected delays.
- **Performance analysis:** Analyze application performance in real time and quickly pinpoint areas that need optimization.
- **Metrics:** Track key application and infrastructure metrics to understand system health and performance trends.
- **Logging:** Centralize and correlate logs with traces and other telemetry to make debugging easier.
- **Error tracking:** Detect errors quickly and investigate their root causes with the surrounding context.
- **SLA monitoring:** Track service-level objectives and identify when your application is approaching or exceeding defined thresholds.
- **Alarms and alerts:** Set up alerts for critical errors, performance degradation, SLA violations, and other anomalies so your team can react quickly.

To add it to this project, run this and approve the code it prints at [observe.nestjs.com/link](https://observe.nestjs.com/link) - signing up for free if you have no account:

```bash
$ npx @nestjs/observe link
```

It installs `@nestjs/observe`, wires it into `AppModule` and `main.ts`, and writes the app key and secret into `.env`, which every `nest start` script (`start`, `start:dev`, `start:debug`) then loads. In production, set `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET` in the environment instead.

Or do it by hand:

```bash
$ npm install @nestjs/observe
```

Then follow the [setup guide](https://docs.nestjs.com/observability/sdk) - it takes a single import and an app key.

The free plan needs no payment details and covers 300,000 events a month. You can also browse the [live demo](https://www.observe-demo.nestjs.com/dashboard) first - the whole dashboard over a busy service's data, with nothing to install.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Auto-instrument your application with [NestJS Observe](https://observe.nestjs.com). Distributed tracing, metrics, and logging made easy. Error tracking and performance monitoring for your NestJS applications.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
