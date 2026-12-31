# پرامپت‌نویسی مهندسی و حالت برنامه‌ریزی (`/plan`)
# Engineering Prompts & Plan Mode

> **وضعیت / Status:** قابلیت رسمی (`/plan`، `/view-plan`، کلیدهای `a/s/c/q`) + جریان کاری پیشنهادی

---

## مفهوم (فارسی)

بهترین مهندسانی که با Grok CLI کار می‌کنند، قبل از نوشتن حتی یک خط کد، **طراحی را قفل می‌کنند**. در Grok CLI، قابلیت رسمی **Plan Mode** دقیقاً برای همین ساخته شده است.

### Plan Mode دقیقاً چگونه کار می‌کند؟
- با `/plan [توضیح]` یا `Shift+Tab` وارد حالت Plan می‌شوید.
- Grok فایل‌ها را می‌خواند، معماری را بررسی می‌کند و یک **طرح پیاده‌سازی (Plan Preview)** آماده می‌کند.
- تا پیش از تأیید شما، **فقط فایل‌های Markdown قابل ویرایش‌اند** (حتی اگر `auto` یا `always-approve` روشن باشد).
- در صفحه مرور طرح (Plan Review)، میان‌برهای رسمی زیر را دارید:
  - `a`: تأیید طرح و شروع پیاده‌سازی (یا تأیید همراه با کامنت‌های ثبت‌شده)
  - `s`: درخواست اصلاح طرح (یادداشت بنویسید و Enter بزنید)
  - `c`: درج کامنت روی یک خط یا بازه مشخص از طرح
  - `q`: خروج از طرح و خاموش کردن Plan mode
  - `Tab`: جابه‌جایی فوکوس بین پیش‌نمایش طرح و ورودی پرامپت
- برای باز کردن مجدد طرح ذخیره‌شده از `/view-plan` استفاده کنید.

### چه زمانی از Plan Mode استفاده کنیم و چه زمانی نکنیم؟
- **استفاده کنید:** معماری جدید، تغییرات چندماژولی، تغییر اسکیمای دیتابیس، ریفکتور حساس، یا نیازمندی‌های دارای ابهام.
- **نیازی نیست:** تغییر نام ساده، رفع باگ تک‌خطی واضح، فرمتینگ، یا تحلیل صرف (برای تحلیل از `Ask` یا زیرعامل `explore` استفاده کنید).

---

## Concept (English)

Lock down the design before touching source files. In **Plan Mode** (`/plan [description]` or `Shift+Tab`), Grok explores the repo and opens a **Plan Preview**—editing only Markdown files until you explicitly approve.

### Official Plan Review Shortcuts
- `a`: Approve and start building (including pending comments)
- `s`: Request changes with notes
- `c`: Comment on a specific line or range
- `q`: Quit plan and exit Plan mode
- `Tab`: Switch focus between preview and prompt
- `/view-plan`: Reopen a saved plan preview

### Anatomy of an Effective Engineering Prompt
Include four elements: **Goal**, **Exact Scope/Files (`@file`)**, **Constraints (what NOT to touch)**, and **Verification Criteria (tests/commands)**.

---

## مثال‌های عملی / Practical Examples

### مثال: شکستن یک فیچر بزرگ به فازهای قابل کنترل در Plan Mode
```text
/plan Implement a multi-tenant Webhook delivery system in NestJS + PostgreSQL + Redis (BullMQ).

Scope:
- Reference @src/modules/messaging/messaging.service.ts for tenant settings & DI conventions.
- Break the plan into 3 independent, shippable phases:
  Phase 1: Prisma schema & migration + DTOs + validation.
  Phase 2: WebhookService + BullMQ producer/consumer with exponential backoff and HMAC-SHA256 signing.
  Phase 3: Unit tests + integration test with mocked HTTP target.

Constraints:
- Do not modify existing auth or messaging endpoints.
- Keep signing secrets encrypted using @src/common/crypto/settings-crypto.service.ts.
- After each phase, run `npm run typecheck` and the new Jest specs.
```

پس از دیدن پیش‌نمایش طرح:
- با کلید `c` روی بخش BullMQ کامنت بگذارید (مثلاً: *`حداکثر ۵ بار تلاش با تاخیر نمایی و Dead-Letter Queue`*).
- با کلید `a` طرح را تأیید کنید تا فقط **فاز ۱** را شروع کند (یا در کامنت بخواهید پس از فاز ۱ متوقف شود تا Git commit بزنید).

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **تأیید چشم‌بسته طرح (`a` سریع):** دو دقیقه خواندن طرح و زدن یک کامنت (`c`) جلوی ۳۰ دقیقه ریفکتور کد اشتباه را می‌گیرد.
- **سپردن کل سیستم در یک فاز واحد:** هر فاز باید کوچک باشد (معمولاً ۳ تا ۷ فایل) تا بتوانید Diff آن را دقیق بخوانید و Commit کنید.

### بهترین روش‌ها / Best Practices
- در پایان هر فاز از کارهای چندمرحله‌ای، `Ctrl+T` را بزنید تا پنل Todoهای سشن را ببینید و وضعیت گام‌های باقی‌مانده را کنترل کنید.

---

## تمرین عملی / Hands-on Exercise

1. برای یک فیچر واقعی در یکی از پروژه‌های خود، یک پرامپت `/plan` با ۴ بخش (Goal، Scope، Constraints، Verification) بنویسید و آن را به ۳ فاز بشکنید.

---

## منابع رسمی / References
- [Plan Mode](https://docs.grok.com/build/features/plan-mode)
- [Sessions — Todos (Ctrl+T)](https://docs.grok.com/build/features/sessions)
