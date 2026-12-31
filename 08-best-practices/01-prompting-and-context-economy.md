# پرامپت دقیق، اقتصاد توکن و حفظ کیفیت کد
# Prompt Precision, Token Economy & Code Quality

> **وضعیت / Status:** بهترین روش‌های مهندسی مبتنی بر قابلیت‌های رسمی (`/context`، `/compact`، `/usage`، `/model`، `/effort`)

---

## مفهوم (فارسی)

مصرف توکن بالا معمولاً نشانه کار پیچیده نیست، بلکه نشانه **پرامپت مبهم یا سشن آلوده** است. مهندسان باتجربه با رعایت پنج اصل، هم هزینه را به حداقل می‌رسانند و هم کد تمیزتری تحویل می‌گیرند:

1. **پرامپت دقیق با ۴ مؤلفه:** هدف + فایل‌های مرجع (`@file`) + محدودیت‌ها (چه چیزهایی تغییر نکند) + دستور راستی‌آزمایی.
2. **اقتصاد کانتکست:**
   - هر تسک جدید = `/new`.
   - جستجوهای سنگین در ریپوی بزرگ = زیرعامل `explore`.
   - قوانین عمومی کوتاه در `AGENTS.md`؛ دستورالعمل‌های تخصصی در `SKILL.md` با فیلد `paths`.
   - پایش منظم مصرف با `/context` و `/usage`.
3. **انتخاب مدل و سطح استدلال متناسب (`/model` و `/effort`):** برای کارهای معماری و دیباگ پیچیده از سطح استدلال بالاتر، و برای کارهای ساده از تنظیمات سریع‌تر استفاده کنید.
4. **راستی‌آزمایی در پایان هر فاز (Verify Every Phase):** هیچ فازی `تمام‌شده` نیست تا وقتی `typecheck`، `lint` و تست‌های مرتبط واقعاً اجرا و سبز نشده باشند.
5. **ثبات قراردادهای پروژه (Consistent Conventions):** هر بار الگوی جدیدی در تیم تثبیت شد، همان یک خط را به `AGENTS.md` اضافه کنید تا کدهای تولیدشده یکدست بمانند.

---

## Concept (English)

High token burn usually signals vague prompts or bloated sessions. Apply five disciplined habits:
1. Write 4-part prompts: Goal + `@file` references + Do-not-touch constraints + Verification command.
2. Keep context lean: `/new` per task, `explore` subagent for broad searches, concise `AGENTS.md`, `paths`-scoped skills, monitor with `/context` and `/usage`.
3. Match model and reasoning effort (`/model`, `/effort`) to task complexity.
4. Verify every phase with real compiler/linter/test runs before moving on.
5. Codify recurring conventions into `AGENTS.md` so generated code stays consistent across the team.

---

## جدول اشتباهات رایج و اصلاح آن‌ها / Common Mistakes & Fixes

| اشتباه رایج / Common Mistake | راه‌حل حرفه‌ای / Professional Fix |
| --- | --- |
| ادامه دادن یک سشن برای ۵ فیچر مختلف | پس از هر Commit/فیچر، `/new` بزنید. |
| چسباندن کل لاگ ۵۰۰۰ خطی در پرامپت | فقط خطوط خطا و Stack Trace مرتبط را بدهید یا اجازه دهید Grok با `grep` بخواند. |
| گذاشتن ۵۰۰ خط دستورالعمل در `AGENTS.md` | قوانین عمومی را زیر ۱۰۰ خط نگه دارید و بقیه را به `.grok/skills/*/SKILL.md` منتقل کنید. |
| پذیرفتن جمله `تست‌ها باید پاس شوند` از مدل | بخواهید دستور واقعی تست را اجرا کند و خروجی واقعی آن را ببینید. |

---

## تمرین عملی / Hands-on Exercise

1. در پروژه فعال خود، دستور `grok inspect` را بزنید و مجموع توکن فایل‌های قوانین خود را بررسی کنید. اگر بیش از ۲۰۰۰ توکن است، بخش‌های تخصصی را به یک Skill منتقل کنید.

---

## منابع رسمی / References
- [Modes & Commands — /context, /usage, /effort](https://docs.grok.com/build/modes-and-commands)
- [AGENTS.md](https://docs.grok.com/build/features/project-rules)
