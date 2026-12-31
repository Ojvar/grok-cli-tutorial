# فاز ۲: برنامه‌ریزی با Plan Mode و پیاده‌سازی مرحله‌ای
# Phase 2: Planning with Plan Mode & Incremental Implementation

> **وضعیت / Status:** پروژه عملی جامع (`grok --sandbox workspace`، `/plan`، مهارت `/nestjs-crud`، `/compact`، Git checkpoints)

---

## مفهوم (فارسی)

حالا Grok را با پروفایل سندباکس `workspace` اجرا می‌کنیم، در **Plan Mode** معماری را در ۳ فاز مشخص می‌کنیم و هر فاز را به‌صورت جداگانه پیاده‌سازی، تست و Commit می‌کنیم. بین فازها با `/context` مصرف پنجره را کنترل کرده و در صورت نیاز `/compact` می‌زنیم.

## Concept (English)

Launch Grok inside `--sandbox workspace`, lock a 3-phase design in **Plan Mode**, invoke your custom `/nestjs-crud` skill, verify each phase with `tsc` and Jest, and commit between phases.

---

## گام‌های عملی / Step-by-Step Execution

### گام ۱: شروع سشن ایمن و نام‌گذاری آن
```bash
grok --sandbox workspace
```

درون TUI:
```text
/rename task-tracker-build
```

### گام ۲: ورود به Plan Mode و قفل کردن ۳ فاز پیاده‌سازی
```text
/plan Design and implement the multi-tenant `tasks` resource for TaskTracker API in 3 phases:

Phase 1 (Foundation):
- Add `TenantGuard` and `@TenantId()` param decorator under `src/common/tenant/` requiring a non-empty `x-tenant-id` header (400 if missing).
- Configure global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })` in @src/main.ts.
- Define a `TaskRepository` interface and an in-memory implementation (plus Prisma schema file `prisma/schema.prisma` ready for PostgreSQL) so unit & e2e tests run fast without needing a live DB.

Phase 2 (Tasks CRUD Module):
- Use the `/nestjs-crud` skill conventions to create `src/modules/tasks/` supporting:
  POST /tasks, GET /tasks?status=&priority=, GET /tasks/:id, PATCH /tasks/:id, DELETE /tasks/:id.
- Enforce strict tenant isolation: a task belonging to Tenant A must return 404 to Tenant B.

Phase 3 (Tests):
- Unit tests for `TenantGuard` and `TasksService`.
- E2E Supertest suite in `test/tasks.e2e-spec.ts` verifying validation, CRUD lifecycle, and cross-tenant isolation.

Stop after implementing Phase 1 so I can review `git diff` and commit before Phase 2.
```

### گام ۳: بررسی طرح و تأیید مرحله‌به‌مرحله
1. در صفحه Plan Preview، طرح را بخوانید. اگر نکته‌ای هست با کلید `c` کامنت بگذارید، سپس `a` بزنید.
2. پس از اتمام **فاز ۱**، در ترمینال دوم بررسی و Commit کنید:
   ```bash
   git diff --stat
   npx tsc --noEmit
   git add . && git commit -m "feat(tenant): add TenantGuard, ValidationPipe, and TaskRepository interface"
   ```
3. در TUI وضعیت کانتکست را بررسی و در صورت نیاز فشرده کنید، سپس فاز ۲ را شروع کنید:
   ```text
   /context
   /compact Keep the approved 3-phase plan and the TenantGuard / TaskRepository interfaces; drop Phase 1 file-read outputs.
   Proceed with Phase 2 using /nestjs-crud tasks. Run typecheck and unit tests, then stop for commit.
   ```
4. پس از سبز شدن تست‌های فاز ۲، Commit بزنید و سپس فاز ۳ را اجرا کنید:
   ```bash
   git add . && git commit -m "feat(tasks): implement multi-tenant Tasks CRUD module"
   ```
   ```text
   Proceed with Phase 3: write and run unit tests and `test/tasks.e2e-spec.ts` via Supertest. Fix any failures until `npx tsc --noEmit`, `npm run lint`, and `npm run test:e2e` all pass.
   ```

---

## اشتباهات رایج در این فاز / Common Mistakes
- **اجازه دادن به اجرای یک‌جای هر ۳ فاز بدون Commit میانی:** اگر در فاز ۳ مشکلی پیش بیاید، تفکیک تغییرات دشوار می‌شود. همیشه بین فازها Commit بزنید.

---

## منابع رسمی / References
- [Plan Mode](https://docs.grok.com/build/features/plan-mode)
- [Sessions — /compact & /context](https://docs.grok.com/build/features/sessions)
