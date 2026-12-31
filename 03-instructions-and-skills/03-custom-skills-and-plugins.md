# ساخت و استفاده از مهارت‌های سفارشی و پلاگین‌ها
# Creating Custom Skills & Plugins

> **وضعیت / Status:** قابلیت رسمی (تأییدشده در `docs.grok.com/build/features/skills-plugins-marketplaces` و `grok plugin --help`)

---

## مفهوم (فارسی)

**مهارت (Skill)** یک پوشه قابل استفاده مجدد است که حداقل یک فایل **`SKILL.md`** (با هدر YAML Frontmatter) دارد و می‌تواند شامل اسکریپت‌ها، قالب‌ها و فایل‌های کمکی نیز باشد.

### مسیرهای کشف خودکار مهارت‌ها (Discovery Paths)
Grok مهارت‌ها را از این مسیرها پیدا می‌کند:
1. `./.grok/skills/<skill-name>/SKILL.md` (تا ریشه مخزن Git بالا می‌رود — **سطح پروژه**)
2. `~/.grok/skills/<skill-name>/SKILL.md` (**سطح کاربر برای همه پروژه‌ها**)
3. `~/.agents/skills/` (سازگاری با استاندارد `AGENTS.md`)
4. پوشه `skills/` داخل هر پلاگین فعال
5. مسیرهای اضافی زیر `[skills] paths` در `~/.grok/config.toml`

### فیلدهای رسمی YAML Frontmatter در `SKILL.md`
| فیلد / Field | کاربرد دقیق / Exact Behavior |
| --- | --- |
| `name` | شناسه مهارت و نام دستور اسلش (`/<name>`). اگر نباشد، نام پوشه استفاده می‌شود. |
| `description` | توضیح دقیق کار مهارت و زمان استفاده (مهم‌ترین عامل برای فراخوانی خودکار توسط Grok). |
| `when-to-use` (یا `when_to_use`) | عبارات محرک اضافه برای فعال‌سازی خودکار. |
| `paths` | الگوهای Glob شبیه `.gitignore` — مهارت مخفی می‌ماند تا وقتی فایل منطبق لمس شود! |
| `argument-hint` | راهنمای تکمیل خودکار در دستور اسلش (مثلاً `<module-name>`). |
| `user-invocable` | نمایش به‌عنوان دستور اسلش (پیش‌فرض `true`؛ فقط مقدار دقیق `true` معتبر است نه `yes`). |
| `disable-model-invocation` | اگر `true` باشد، فقط با دستور اسلش دستی اجرا می‌شود و مدل خودکار آن را صدا نمی‌زند. |
| `metadata` | نقشه رشته‌ای مانند `author` و `short-description` برای نمایش در UI. |

> **نکته رسمی درباره `allowed-tools`:** طبق مستندات رسمی، فیلد `allowed-tools` در `SKILL.md` مجوز ابزار اعطا یا محدود **نمی‌کند**؛ برای محدودیت واقعی ابزار از `[permission]` و `Sandbox` استفاده کنید.

---

## Concept (English)

A **Skill** is a reusable directory containing `SKILL.md` (with YAML frontmatter) plus optional scripts or templates.

### Discovery Paths
- Project: `./.grok/skills/<name>/SKILL.md` (walked up to git root)
- User: `~/.grok/skills/<name>/SKILL.md` and `~/.agents/skills/`
- Enabled plugins' `skills/` directory, or extra paths under `[skills] paths` in `~/.grok/config.toml`

User-invocable skills automatically become slash commands: `/<skill-name>` (or qualified `/local:<skill-name>` if names collide). Using `paths` globs keeps domain skills hidden until a matching file is touched—saving context tokens!

---

## مثال‌های عملی / Practical Examples

### مثال ۱: مهارت سفارشی برای ساخت ماژول NestJS (سطح پروژه)
مسیر فایل: `.grok/skills/nestjs-module/SKILL.md`
```markdown
---
name: nestjs-module
description: Scaffold a clean NestJS feature module with Controller, Service, DTOs, Swagger decorators, and Jest unit tests. Use when creating a new domain module or REST resource in a NestJS project.
when-to-use: create nestjs module, new api resource, scaffold endpoint
paths:
  - "src/modules/**"
  - "apps/**/src/**"
argument-hint: "<resource-name>"
user-invocable: true
metadata:
  author: "ojvar"
  short-description: "Scaffold NestJS module with DTOs and unit tests"
---

# NestJS Module Scaffolding Procedure

When invoked with a resource name (e.g., `/nestjs-module invoices`):

1. Inspect an existing module under `src/modules/` to match the project's exact imports, ORM (Prisma/TypeORM), and error conventions.
2. Create the directory `src/modules/<resource>/` containing:
   - `<resource>.module.ts`
   - `<resource>.controller.ts` (thin controller, Swagger `@ApiTags` / `@ApiOperation`)
   - `<resource>.service.ts` (business logic, dependency injection)
   - `dto/create-<resource>.dto.ts` and `dto/update-<resource>.dto.ts` (using `class-validator`)
   - `<resource>.service.spec.ts` (Jest unit tests covering happy path + validation/not-found edge cases)
3. Register the module in `AppModule` (or the parent feature module).
4. Run `npm run typecheck` and `npx jest src/modules/<resource>/<resource>.service.spec.ts` and verify all tests pass.
```

### مثال ۲: مهارت ممیزی ایمن Dockerfile و CI (فراخوانی دستی با `disable-model-invocation: true`)
مسیر فایل: `~/.grok/skills/docker-audit/SKILL.md`
```markdown
---
name: docker-audit
description: Audit Dockerfiles and docker-compose files for security, multi-stage builds, non-root users, and layer caching.
paths:
  - "**/Dockerfile*"
  - "**/docker-compose*.yml"
disable-model-invocation: true
user-invocable: true
---

# Docker Security & Optimization Audit

Review the referenced Dockerfile/Compose files WITHOUT modifying them unless explicitly asked:
1. Check for non-root `USER` directive and minimal base images.
2. Check for leaked secrets in `ENV` or `ARG`.
3. Verify multi-stage builds separate build dependencies from runtime.
4. Check layer ordering so `package.json` / lockfile copy precedes source copy.
5. Output findings grouped by severity: Critical, Medium, Optimization.
```

### دستورات بررسی و مدیریت مهارت‌ها و پلاگین‌ها / Verify & Manage Skills & Plugins
```bash
# بررسی اینکه Grok مهارت جدید شما را شناسایی کرده است
grok inspect

# مدیریت پلاگین‌ها از خط فرمان / Manage plugins via CLI
grok plugin list
grok plugin validate ./my-plugin
```

درون TUI:
- `/skills` برای مشاهده و مدیریت مهارت‌ها
- `/nestjs-module invoices` برای اجرای مستقیم مهارت
- `/plugins` و `/marketplace` برای نصب و مدیریت پلاگین‌ها

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **نوشتن `description` خیلی کلی (مثلاً `Helps with coding`):** مدل نمی‌داند چه زمانی آن را به‌طور خودکار فعال کند. در `description` دقیقاً بنویسید *چه کاری می‌کند و چه زمانی استفاده شود*.
- **نوشتن `user-invocable: yes` به‌جای `true`:** طبق مستندات رسمی، در YAML frontmatter فقط مقدار دقیق `true` معتبر است و `yes` معادل `false` تفسیر می‌شود!

### بهترین روش‌ها / Best Practices
- برای مهارت‌های تخصصی (مثل Prisma یا Docker) حتماً فیلد `paths` را تنظیم کنید تا فقط هنگام کار با فایل‌های مرتبط فعال شوند.
- مهارت‌های عمومی خود را در `~/.grok/skills/` و مهارت‌های اختصاصی تیم را در `.grok/skills/` داخل Git پروژه قرار دهید.

---

## تمرین عملی / Hands-on Exercise

1. در یک پوشه تست، فایل `.grok/skills/ts-review/SKILL.md` را با Frontmatter معتبر ایجاد کنید.
2. دستور `grok inspect` را اجرا کنید و تأیید کنید که مهارت `ts-review` در لیست کشف‌شده‌ها ظاهر می‌شود.

---

## منابع رسمی / References
- [Skills, Plugins & Marketplaces](https://docs.grok.com/build/features/skills-plugins-marketplaces)
- [CLI Reference — grok plugin & grok inspect](https://docs.grok.com/build/cli/reference)
