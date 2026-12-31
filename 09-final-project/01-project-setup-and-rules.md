# فاز ۱: راه‌اندازی پروژه، `AGENTS.md` و مهارت سفارشی
# Phase 1: Project Setup, `AGENTS.md` & Custom Skill

> **وضعیت / Status:** پروژه عملی جامع (ترکیب قابلیت‌های رسمی Grok CLI و جریان کاری NestJS/TS)

---

## مفهوم (فارسی)

در این فاز، اسکلت پروژه **TaskTracker API** (یک سرویس Multi-tenant مدیریت وظایف با فیلتر وضعیت و اولویت) را می‌سازیم و **زیرساخت هوشمندی Grok CLI** یعنی `AGENTS.md` و یک مهارت سفارشی `.grok/skills/nestjs-crud/SKILL.md` را پیکربندی و با `grok inspect` راستی‌آزمایی می‌کنیم.

## Concept (English)

Initialize the **TaskTracker API** workspace, establish Git hygiene, author a concise `AGENTS.md` plus a reusable `.grok/skills/nestjs-crud/SKILL.md`, and verify discovery with `grok inspect` before writing any feature code.

---

## گام‌های عملی / Step-by-Step Execution

### گام ۱: ساخت مخزن و اسکلت اولیه NestJS + Git Checkpoint اول
```bash
mkdir -p ~/projects/task-tracker-api && cd ~/projects/task-tracker-api
npx @nestjs/cli new . --package-manager npm --skip-git --strict
git init
git add .
git commit -m "chore: scaffold NestJS strict TypeScript project"
```

### گام ۲: نوشتن `AGENTS.md` در ریشه پروژه
```markdown
# AGENTS.md — TaskTracker API

## Stack & Standards
- Node.js 22, TypeScript (`strict: true`, never use `any`), NestJS, PostgreSQL (Prisma), Jest + Supertest.
- Multi-tenant rule: every task query MUST filter by `tenantId` (read from `x-tenant-id` header via a dedicated Guard/Decorator).

## Commands
- Typecheck: `npx tsc --noEmit`
- Lint: `npm run lint`
- Unit tests: `npx jest <path>`
- E2E tests: `npm run test:e2e`

## Engineering Rules
- Validate all inputs using `class-validator` DTOs with `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })`.
- Keep controllers thin; place business rules in services.
- Never commit `.env` or hardcode database credentials.
- Before finishing any phase, run typecheck and the relevant tests.
```

### گام ۳: ساخت مهارت سفارشی `.grok/skills/nestjs-crud/SKILL.md`
```markdown
---
name: nestjs-crud
description: Build a multi-tenant NestJS CRUD resource with strict DTO validation, Swagger decorators, and Jest unit tests.
paths:
  - "src/modules/**"
argument-hint: "<resource-name>"
user-invocable: true
---

# Multi-Tenant NestJS CRUD Checklist

1. Create `src/modules/<name>/` with module, controller, service, repository/prisma adapter, and DTOs.
2. Enforce `@TenantId()` parameter on every controller handler and pass it into every service & DB query.
3. Add Swagger `@ApiTags`, `@ApiOperation`, and `@ApiHeader({ name: 'x-tenant-id', required: true })`.
4. Add unit tests covering: create, list with filters, cross-tenant access denial (404), and validation errors.
5. Run `npx tsc --noEmit` and `npx jest src/modules/<name>/`.
```

### گام ۴: راستی‌آزمایی پیکربندی با `grok inspect` و Git Checkpoint دوم
```bash
grok inspect
git add AGENTS.md .grok/skills/nestjs-crud/SKILL.md
git commit -m "chore(grok): add AGENTS.md and nestjs-crud skill"
```

**خروجی مورد انتظار `grok inspect`:** نمایش `AGENTS.md` با تعداد توکن آن و مهارت `nestjs-crud` بدون هیچ خطایی.

---

## منابع رسمی / References
- [AGENTS.md](https://docs.grok.com/build/features/project-rules)
- [Skills, Plugins & Marketplaces](https://docs.grok.com/build/features/skills-plugins-marketplaces)
