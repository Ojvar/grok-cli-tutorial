# تحلیل ایمن کدبیس بدون تغییر ناخواسته
# Safe Codebase Analysis Without Unwanted Edits

> **وضعیت / Status:** قابلیت رسمی (حالت `Ask`، پروفایل `--sandbox read-only`، زیرعامل `explore`، متغیر `GROK_WRITE_FILE=0`)

---

## مفهوم (فارسی)

وقتی وارد یک ریپوزیتوری ناآشنا یا کدبیس قدیمی (Legacy) می‌شوید، اولین اولویت این است که **فقط بخوانید و بفهمید**—بدون اینکه عامل تصادفاً فایلی را ویرایش کند یا دستور شل مخربی بزند.

Grok CLI چهار لایه رسمی برای تضمین تحلیل فقط‌خواندنی در اختیار شما می‌گذارد:
1. **حالت `Ask` در TUI (با `Shift+Tab`):** تمام ویرایش‌ها، حذف‌ها و دستورات شل را (حتی برای زیرعامل‌ها) مسدود می‌کند.
2. **پروفایل سندباکس `read-only` (`grok --sandbox read-only`):** در سطح هسته لینوکس (Landlock)، نوشتن روی فایل‌سیستم پروژه و دسترسی شبکه فرایندهای فرزند را به‌طور فیزیکی مسدود می‌کند.
3. **زیرعامل داخلی `explore`:** یک زیرعامل رسمی فقط‌خواندنی (Read، List، Search—بدون شل و بدون ویرایش) که در کانتکست مجزا جستجو کرده و خلاصه برمی‌گرداند.
4. **غیرفعال کردن ابزار نوشتن (`GROK_WRITE_FILE=0` یا `--disallowed-tools`):** برای اسکریپت‌های Headless که فقط تحلیل انجام می‌دهند.

---

## Concept (English)

When exploring an unfamiliar or legacy codebase, guarantee zero side effects using Grok's built-in read-only layers:
1. **TUI `Ask` mode (`Shift+Tab`):** Refuses all file edits, deletes, and shell commands (for subagents too).
2. **`--sandbox read-only`:** Enforces OS-level write restrictions (Landlock on Linux) and blocks child network access.
3. **`explore` subagent:** Built-in read/list/search-only subagent that keeps heavy search noise out of your main context window.
4. **`GROK_WRITE_FILE=0`:** Disables the write tool for read-only headless runs.

---

## مثال‌های عملی و دستورات واقعی / Practical Examples & Real CLI Commands

```bash
# ۱. ورود به ریپوزیتوری با قفل فیزیکی فایل‌سیستم در سطح سیستم‌عامل
cd ~/projects/legacy-service
grok --sandbox read-only

# ۲. تحلیل تک‌نوبتی Headless با قفل نوشتن و محدودیت دورها
GROK_WRITE_FILE=0 grok -p "Analyze package.json, tsconfig.json, and src/main.ts. Summarize frameworks, ORM, auth strategy, and entry points." --sandbox read-only --max-turns 6
```

درون TUI (پس از زدن `Shift+Tab` تا رسیدن به وضعیت `ask`):
```text
Use an explore subagent to locate all HTTP route definitions, authentication guards, and database connection setups. Return a structured summary with exact file paths.
```

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **اکتفا به نوشتن `لطفاً چیزی را تغییر نده` در پرامپت معمولی حالت Agent:** به جای تکیه صرف بر پرامپت، از ضمانت فنی حالت `Ask` یا `--sandbox read-only` استفاده کنید.
- **باز کردن یک ریپوی نامطمئن (مثلاً از GitHub) بدون Sandbox:** برای ریپوهای ناشناس همیشه از `grok --sandbox strict` یا `grok --sandbox read-only` استفاده کنید و به هوک‌های پروژه (`/hooks-trust`) اعتماد نکنید.

### بهترین روش‌ها / Best Practices
- از زیرعامل `explore` بخواهید مسیر فایل‌ها و شماره خطوط را دقیق برگرداند تا در مرحله بعد (طراحی و کدنویسی) بتوانید مستقیم با `@file` به آن‌ها ارجاع دهید.

---

## تمرین عملی / Hands-on Exercise

1. در یکی از پروژه‌های موجود خود، دستور زیر را اجرا کنید (بدون نیاز به هیچ تغییری در کد):
   ```bash
   grok --sandbox read-only
   ```
2. با `Shift+Tab` حالت را روی `ask` بگذارید و بپرسید تمام فایل‌های Entry Point و لایه دیتابیس کجا هستند.

---

## منابع رسمی / References
- [Modes & Commands — Ask Mode](https://docs.grok.com/build/modes-and-commands)
- [Sandbox Profiles](https://docs.grok.com/build/features/sandbox)
- [Subagents — explore](https://docs.grok.com/build/features/subagents)
