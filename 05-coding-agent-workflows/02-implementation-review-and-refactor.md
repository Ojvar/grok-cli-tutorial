# پیاده‌سازی، بررسی کد، ریفکتور و کنترل تغییرات
# Implementation, Code Review, Refactoring & Scope Control

> **وضعیت / Status:** قابلیت رسمی (`/density`، `/rewind`، `--allow/--deny`) + جریان کاری پیشنهادی

---

## مفهوم (فارسی)

وقتی عامل کد می‌نویسد، نقش شما **معمار و بازبین کد (Architect & Reviewer)** است. شما باید دقیقاً بدانید چه تغییراتی اعمال شده و چگونه از `تغییرات ناخواسته` (Scope Creep) جلوگیری کنید.

### جلوگیری از تغییرات ناخواسته (Preventing Unwanted Changes)
1. **قید صریح محدوده (Explicit Boundaries):** مشخص کنید کدام فایل‌ها مجاز به تغییرند و کدام‌ها نباید لمس شوند (مثلاً «فقط فایل‌های داخل `src/modules/orders/` را تغییر بده؛ فایل‌های `libs/common/` را لمس نکن»).
2. **حالت `/density Diff focus`:** تمرکز نمایشگر TUI را روی Diff تغییرات بگذارید.
3. **بازبینی با Git قبل از هر Commit:** همیشه `git diff --stat` و `git diff` را بررسی کنید تا مطمئن شوید کدهای اضافه، `console.log`ها یا تغییرات فرمتینگ بی‌ربط وارد نشده‌اند.
4. **درخواست ریفکتورینگ ایمن:** ریفکتورینگ را از تغییر رفتار (Feature/Bugfix) جدا کنید. ابتدا تست‌های موجود را اجرا کنید (سبز باشند)، سپس ریفکتور کنید و دوباره تست بگیرید.

---

## Concept (English)

When delegating implementation to Grok, act as the lead reviewer: bound the scope, inspect every diff, and separate refactoring from behavior changes.

### Preventing Unwanted Code Changes
- State explicit **do-not-touch boundaries** in your prompt.
- Use `/density Diff focus` in the TUI to keep file diffs front and center.
- Inspect `git diff --stat` and `git diff` after each phase before committing.
- If Grok goes down the wrong path, undo files with `git restore <files>` **and** truncate the bad turns from conversation history with `/rewind`.

---

## مثال‌های عملی / Practical Examples

### ۱. پرامپت ریفکتورینگ تمیز (بدون تغییر رفتار API)
```text
Refactor @src/modules/reports/reports.service.ts to extract the CSV streaming logic into a dedicated `ReportsCsvExporter` provider in the same module.

Requirements:
- Preserve all public method signatures and HTTP responses identically.
- Do not touch any files outside `src/modules/reports/`.
- Run existing tests in `src/modules/reports/reports.service.spec.ts` before and after refactoring to prove zero regressions.
```

### ۲. پرامپت خودبازبینی کد قبل از Commit (Self-Review)
```text
Run `git diff` and review your own changes as a senior TypeScript/NestJS reviewer:
- Flag any missing error handling, unhandled promises, N+1 queries, or loose types.
- Do not edit anything yet; list findings first.
```

### ۳. بازگرداندن تمیز در صورت انحراف عامل / Clean Rollback
```bash
# ۱. بازگرداندن فایل‌ها روی دیسک / Revert unwanted edits on disk
git status
git restore src/modules/reports/

# ۲. سپس در TUI دستور /rewind (یا Esc Esc) را بزنید تا تاریخچه گفتگو هم پاک شود
```

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **ترکیب ریفکتور + افزودن فیچر جدید در یک پرامپت:** اگر تست شکست بخورد، نمی‌دانید از ریفکتور بوده یا از فیچر جدید.
- **اصلاح پیاپی روی کد خراب بدون `/rewind`:** اگر دو بار تلاش عامل برای اصلاح یک بخش به بن‌بست خورد، به‌جای سومین پرامپت روی تاریخچه شلوغ، `git restore` + `/rewind` بزنید و پرامپت دقیق‌تر بنویسید.

### بهترین روش‌ها / Best Practices
- بعد از هر فاز کوچکِ موفق، یک **Git Checkpoint Commit** بزنید تا همیشه نقطه بازگشت تمیز داشته باشید.

---

## تمرین عملی / Hands-on Exercise

1. در یک شاخه Git جدید (`git checkout -b practice/grok-refactor`)، یک تابع طولانی در یکی از پروژه‌های خود انتخاب کنید.
2. از Grok بخواهید بدون تغییر امضای عمومی، آن را به دو helper کوچک بشکند و تست‌ها را اجرا کند.
3. خروجی `git diff` را خط‌به‌خط بررسی کنید.

---

## منابع رسمی / References
- [Modes & Commands — /density, /rewind](https://docs.grok.com/build/modes-and-commands)
- [Sessions — Rewinding](https://docs.grok.com/build/features/sessions)
