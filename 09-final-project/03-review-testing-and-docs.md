# فاز ۳: بازبینی کد، تست‌نویسی و مستندسازی نهایی
# Phase 3: Code Review, Testing & Final Documentation

> **وضعیت / Status:** پروژه عملی جامع (حالت `Ask`، `/new`، `/plan` برای Markdown، `grok export`)

---

## مفهوم (فارسی)

پس از اتمام پیاده‌سازی و تست‌ها، نباید کار را تمام‌شده بدانیم. در این فاز با یک **سشن تازه (`/new`)** در حالت **`Ask`** (تا مدل دچار سوگیری نسبت به کد خودش نباشد!) کل پروژه را ممیزی می‌کنیم، تست‌ها را نهایی می‌کنیم و مستندات `README.md` و `docs/API.md` را تولید می‌نماییم.

## Concept (English)

Open a fresh session (`/new`) in `Ask` mode for an unbiased code review, run full verification checks, and generate clean project documentation using Plan mode's Markdown-only gate.

---

## گام‌های عملی / Step-by-Step Execution

### گام ۱: بازبینی بی‌طرفانه کد در سشن جدید و حالت `Ask`
درون TUI:
```text
/new
```
با `Shift+Tab` به حالت **Ask** بروید و بپرسید:
```text
Perform a strict senior backend code review of `src/` and `test/`:
1. Verify every repository and service method enforces `tenantId` isolation with zero leaks.
2. Check DTO validation edge cases (empty strings, invalid enum values, extra unknown properties).
3. Check HTTP status codes (201 on create, 200/204 on delete, 400 on missing x-tenant-id, 404 on cross-tenant access).
4. List any improvements prioritized by severity. Do not modify files.
```

### گام ۲: رفع ایرادات واقعی و اجرای کامل تست‌ها
اگر در گام ۱ ایرادی پیدا شد، با `Shift+Tab` به حالت `Agent` برگردید، اصلاح کنید و تأیید نهایی بگیرید:
```bash
npx tsc --noEmit
npm run lint
npm test
npm run test:e2e
```

### گام ۳: تولید مستندات پروژه در حالت `Plan` (ایمن — فقط Markdown)
```text
/plan Write a concise `README.md` and `docs/API.md` for TaskTracker API documenting:
- Setup and local commands
- Required `x-tenant-id` header and curl examples for all 5 endpoints
- Architecture summary (TenantGuard, TaskRepository abstraction, Prisma schema)
```

### گام ۴: Commit نهایی و خروجی گرفتن از تاریخچه یادگیری
```bash
git add .
git commit -m "docs: add API documentation and project README"

# اختیاری: ذخیره کل گزارش سشن به‌عنوان مرجع تیمی / Optional: export transcript
grok sessions list
grok export <session-id> ./docs/build-session-notes.md
```

---

## چک‌لیست تکمیل پروژه پایانی / Capstone Completion Checklist

- [ ] `AGENTS.md` کوتاه و دقیق در ریشه پروژه وجود دارد و با `grok inspect` دیده می‌شود.
- [ ] مهارت سفارشی `.grok/skills/nestjs-crud/SKILL.md` ساخته و استفاده شده است.
- [ ] پیاده‌سازی در ۳ فاز مجزا با ۳+ Commit تمیز انجام شده است.
- [ ] `/context` و `/compact` برای مدیریت پنجره کانتکست به کار رفته است.
- [ ] یک ممیزی جداگانه در حالت `Ask` و سشن تازه انجام شده است.
- [ ] `tsc --noEmit`، `npm run lint`، `npm test` و `npm run test:e2e` همگی بدون خطا پاس شده‌اند.

---

## تبریک! / Congratulations!
شما اکنون چرخه کامل مهندسی نرم‌افزار با **Grok CLI** را به‌صورت عملی و استاندارد تجربه کرده‌اید. برای مرور سریع روزمره از [برگه تقلب دستورات](../cheatsheet.md) و [واژه‌نامه دوزبانه](../glossary.md) استفاده کنید.

---
[← بازگشت به فهرست دوره](../README.md)
