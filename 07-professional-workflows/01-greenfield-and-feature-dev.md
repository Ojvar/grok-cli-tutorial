# شروع پروژه جدید و پیاده‌سازی فیچر
# Starting a Greenfield Project & Implementing Features

> **وضعیت / Status:** جریان کاری پیشنهادی روی قابلیت‌های رسمی (`AGENTS.md`، `/plan`، `Shift+Tab`، `grok -w`)

---

## مفهوم (فارسی)

### ۱. شروع یک پروژه جدید (Greenfield Project)
بزرگ‌ترین اشتباه هنگام شروع یک پروژه جدید با عامل کدنویسی این است که بگویید *`یک پروژه NestJS کامل با احراز هویت و دیتابیس بساز`*. در عوض، **ابتدا اسکلت و قوانین (`AGENTS.md`) را بسازید**:
1. ریپوی Git را بسازید (`git init`) و اسکلت اولیه را با ابزار رسمی (مثل `npx @nestjs/cli new`) ایجاد و Commit کنید.
2. فایل `AGENTS.md` را با استانداردهای استک خود بنویسید (نسخه Node، قوانین TypeScript، ORM، تست و Lint).
3. سپس در **Plan Mode**، فاز اول (تنظیمات Config، Health Check، Docker Compose برای Postgres/Redis) را طراحی و اجرا کنید.

### ۲. پیاده‌سازی فیچر جدید در کدبیس موجود (Feature Development)
1. یک شاخه یا Worktree جدید باز کنید (`grok -w=feat-invoices --ref develop`).
2. ابتدا در حالت `Ask` یا با یک زیرعامل `explore` الگوی موجود را پیدا کنید.
3. با `/plan` طراحی فیچر را در ۲–۳ فاز کوچک قفل کنید.
4. هر فاز را پیاده‌سازی، Typecheck، تست و Commit کنید.

---

## Concept (English)

- **Greenfield:** Scaffold the baseline with official tooling (`@nestjs/cli`), commit it, author a concise `AGENTS.md`, then build feature-by-feature using Plan mode and Git checkpoints.
- **Feature work in an existing repo:** Isolate in a branch or `grok -w` worktree, locate a reference pattern first, lock the design with `/plan`, and ship in small verified commits.

---

## مثال عملی: پیاده‌سازی فیچر Idempotency Key روی Endpoint پرداخت در NestJS

```bash
# شروع در یک Worktree ایزوله از شاخه develop
grok -w=feat-idempotency --ref develop
```

درون TUI (حالت Plan):
```text
/plan Add Redis-backed Idempotency-Key support for POST /payments in NestJS.

Reference files:
- @src/modules/payments/payments.controller.ts
- @src/modules/payments/payments.service.ts
- @src/common/redis/redis.service.ts

Requirements:
- Create an `IdempotencyInterceptor` under `src/common/interceptors/` that reads the `Idempotency-Key` header.
- Store status (`in_progress` / `completed`) + serialized response in Redis with a 24h TTL, scoped per `tenantId`.
- Return 409 Conflict if the same key is currently in progress; replay the cached response if completed.
- Phase 1: Interceptor + unit tests (mocked Redis).
- Phase 2: Wire onto `POST /payments` + Supertest integration test.

Do not touch existing payment provider clients.
```

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **ساخت کل پروژه در یک پرامپت واحد:** خروجی غیرقابل نگهداری با ده‌ها تصمیم معماری ناخواسته تولید می‌کند.
- **نشان ندادن الگوی موجود پروژه به Grok:** اگر فایل مرجع ندهید، ممکن است Grok در یک پروژه Prisma شروع به نوشتن کد TypeORM کند!

### بهترین روش‌ها / Best Practices
- همیشه یک `git commit` تمیز پس از هر فاز بزنید تا اگر فاز بعدی خراب شد، به فاز قبلی برگردید.

---

## تمرین عملی / Hands-on Exercise

1. برای یک فیچر بعدی در بک‌اند خود، یک پرامپت `/plan` دو فازی با فایل مرجع، نیازمندی‌ها و شرط `Do not touch` بنویسید.

---

## منابع رسمی / References
- [Plan Mode](https://docs.grok.com/build/features/plan-mode)
- [Worktrees](https://docs.grok.com/build/features/worktrees)
