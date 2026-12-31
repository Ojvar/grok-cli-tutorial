# ارائه و محدودسازی کانتکست (مثال‌های خوب و بد)
# Providing & Scoping Context (Good vs. Bad Examples)

> **وضعیت / Status:** قابلیت رسمی (`@file»، `--add-dir»، `GROK_RESPECT_GITIGNORE») + جریان کاری پیشنهادی

---

## مفهوم (فارسی)

بهترین روش برای گرفتن کد دقیق از Grok این است که **نقطه شروع دقیق** را در اختیارش بگذارید و اجازه ندهید در فایل‌های تولیدشده (`dist/»، `node_modules/»، `coverage/») سرگردان شود.

### ابزارهای رسمی برای دادن کانتکست دقیق
1. **ارجاع مستقیم با `@» در TUI:** با تایپ `@src/modules/orders/orders.service.ts» فایل دقیقاً در پرامپت شما ارجاع داده می‌شود.
2. **افزودن پوشه مرتبط با `--add-dir»:** اگر Backend (NestJS) و Shared Types یا Frontend (Vue/React) در دو پوشه جدا هستند، با `grok --add-dir ../shared-types» هر دو را در دسترس بگذارید.
3. **احترام به `.gitignore»:** Grok به‌طور پیش‌فرض فایل‌های داخل `.gitignore» را هنگام جستجو و خواندن نادیده می‌گیرد (قابل کنترل با `GROK_RESPECT_GITIGNORE=1» یا `[tools] respect_gitignore» در `config.toml»).
4. **پرامپت از روی فایل (`--prompt-file»):** برای مشخصات فنی بلند (Spec) به‌جای تایپ دستی، فایل Markdown مشخصات را با `--prompt-file spec.md» بدهید.

---

## Concept (English)

Give Grok exact entry points and keep generated artifacts out of its search scope.

### Official Scoping Mechanisms
1. **`@» file mentions in TUI:** Reference exact files (e.g., `@src/auth/jwt.strategy.ts») so Grok doesn't waste turns searching.
2. **`--add-dir <DIR>»:** Add sibling repositories (e.g., shared DTO packages or frontend repos) without moving files.
3. **`.gitignore» filtering:** Search/read tools respect `.gitignore» by default (controlled via `GROK_RESPECT_GITIGNORE» or `[tools] respect_gitignore»).
4. **`--prompt-file <PATH>»:** Pass detailed specifications cleanly in headless runs.

---

## مثال‌های عملی: خوب در برابر بد / Practical Examples: Good vs. Bad Context

### ❌ مثال بد (کانتکست مبهم و پرهزینه) / Bad Example
```text
Fix the bug in the API, users say checkout fails sometimes. Check everything and fix it.
```
**چرا بد است؟** هیچ فایل، پیام خطا، endpoint یا سناریوی بازتولیدی مشخص نشده؛ Grok مجبور می‌شود ده‌ها فایل نامرتبط را بخواند و پنجره کانتکست را پر کند.

### ✅ مثال خوب (کانتکست دقیق و هدفمند) / Good Example
```text
@src/modules/checkout/checkout.service.ts @src/modules/checkout/checkout.controller.ts
POST /checkout returns 500 when `couponCode» is an empty string "".
Expected: treat empty string as no coupon (or reject with 400 via class-validator DTO).
Check @src/modules/checkout/dto/create-checkout.dto.ts first, explain the root cause, then propose a minimal fix with a unit test.
```
**چرا خوب است؟** فایل‌های دقیق مشخص‌اند، رفتار فعلی و مورد انتظار روشن است، و دامنه تغییر محدود شده است.

### ❌ مثال بد در مونو‌ریپو / Bad Monorepo Launch
```bash
# اجرا در ریشه بدون هیچ راهنمایی در AGENTS.md
grok "Add pagination to users endpoint"
```

### ✅ مثال خوب در مونو‌ریپو / Good Monorepo Launch
```bash
# اجرا با پوشه کاری دقیق یا ارجاع مستقیم به پکیج
grok --cwd packages/api "@src/users/users.controller.ts Add cursor-based pagination following @src/orders/orders.controller.ts"
```

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **ارجاع دادن به ۱۵ فایل به‌صورت هم‌زمان با `@»:** فقط فایل‌های کلیدی (معمولاً ۱ تا ۴ فایل) و یک فایل نمونه الگو (Reference Pattern) را با `@» بدهید و بقیه را به جستجوی هدفمند Grok بسپارید.
- **نبودن `dist/» یا `.next/» در `.gitignore»:** باعث می‌شود Grep نتایج تکراری از فایل‌های کامپایل‌شده برگرداند و مدل را گیج کند.

### بهترین روش‌ها / Best Practices
- همیشه یک `فایل مرجع (Reference Implementation)» نشان دهید: مثلاً *`دقیقاً مطابق الگوی `@src/modules/users/users.service.ts» ماژول جدید را بساز»*.

---

## تمرین عملی / Hands-on Exercise

1. یکی از تسک‌های واقعی هفته گذشته خود را انتخاب کنید و یک پرامپت `خوب» برای آن بنویسید که شامل: (الف) ۲ فایل با `@»، (ب) رفتار فعلی/مورد انتظار، و (ج) یک فایل الگوی مرجع باشد.

---

## منابع رسمی / References
- [Grok Build — Overview (@ mentions)](https://docs.grok.com/build/overview)
- [Settings Reference — GROK_RESPECT_GITIGNORE](https://docs.grok.com/build/settings/reference)
