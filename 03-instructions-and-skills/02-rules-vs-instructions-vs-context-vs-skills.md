# تفاوت Rules، Instructions، Context و Skills
# Rules vs. Instructions vs. Context vs. Skills

> **وضعیت / Status:** جمع‌بندی مفهومی مبتنی بر مستندات رسمی `project-rules` و `skills-plugins-marketplaces`

---

## مفهوم (فارسی)

یکی از رایج‌ترین ابهامات هنگام شروع کار با Grok CLI این است که **هر دستورالعمل را دقیقاً کجا باید گذاشت؟** جدول زیر مرز دقیق این چهار مفهوم را مشخص می‌کند:

| مفهوم / Concept | محل نگهداری / Location | زمان بارگذاری / Loaded When | بهترین کاربرد / Best Used For |
| --- | --- | --- | --- |
| **System / CLI Instructions** | پرامپت سیستمی پایه + `--rules` یا `--system-prompt-override` | در لحظه شروع فرایند CLI | محدودیت‌های تک‌اجرا (مثلاً در CI) یا تغییر رفتار پایه عامل. |
| **Project / Global Rules (`AGENTS.md`)** | `~/.grok/`، `AGENTS.md`، `.grok/rules/*.md` | **همیشه** در ابتدای هر سشن در آن مسیر | استانداردهای همیشگی پروژه: دستورات بیلد/تست، استایل کد، قوانین معماری و امنیت. |
| **Context** | فایل‌های `@file`، تاریخچه گفتگو، خروجی ابزارها، `/memory` | **پویا** در طول سشن | کدها، لاگ‌ها و اطلاعات خاص تسک فعلی (مثلاً فایل یک باگ یا خروجی یک تست). |
| **Skills (`SKILL.md`)** | `.grok/skills/<name>/`، `~/.grok/skills/<name>/`، `~/.agents/skills/` | **فقط در زمان نیاز** (خودکار با `description`/`paths` یا دستی با `/<skill-name>`) | دستورالعمل‌های مرحله‌ای و تخصصی قابل استفاده مجدد (مثلاً ساخت ماژول NestJS، ممیزی Dockerfile، نوشتن Migration). |

---

## Concept (English)

Knowing where to put guidance prevents bloated context windows and makes Grok predictable:

- **Rules (`AGENTS.md`, `.grok/rules/*.md`):** Always loaded for the directory tree. Keep them short—reserved for conventions that apply to *almost every* task.
- **Skills (`SKILL.md`):** Loaded **on demand** (automatically matched by `description`, `when-to-use`, or `paths`, or invoked explicitly via `/<skill-name>`). Put multi-step procedures, checklists, templates, and helper scripts here so they don't consume tokens when irrelevant.
- **Context:** Ephemeral, task-specific information (`@file` mentions, tool outputs, conversation history).
- **CLI / System Instructions (`--rules`):** Ephemeral one-off overrides for a single run or script.

---

## مثال تصمیم‌گیری واقعی / Practical Decision Matrix

- *«همیشه تست‌ها را با `npm run test:unit` اجرا کن و از `any` استفاده نکن»* ← **Rule در `AGENTS.md`** (چون تقریباً در هر تسکی لازم است).
- *`چک‌لیست ۱۵ مرحله‌ای برای ساخت یک ماژول جدید NestJS شامل Controller، Service، DTO، Swagger و Spec`* ← **Skill در `.grok/skills/nestjs-module/SKILL.md`** (چون فقط وقتی ماژول جدید می‌سازید لازم است).
- *«این فایل لاگ خطای Redis در `@logs/redis.err` را بررسی کن»* ← **Context** (مختص همین سشن).
- *`در این اجرای CI فقط خروجی JSON بده و هیچ فایلی ویرایش نکن`* ← **CLI Flags (`--rules` + `--output-format json` + `--sandbox read-only`)**.

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **ریختن چک‌لیست‌های تخصصی (مثل Docker، Kubernetes، Migration، PR Review) داخل `AGENTS.md`:** باعث مصرف دائمی هزاران توکن حتی هنگام رفع یک تایپوی ساده می‌شود. آن‌ها را به **Skills** منتقل کنید.

### بهترین روش‌ها / Best Practices
- `AGENTS.md` را به‌عنوان `قانون اساسی کوتاه پروژه` و پوشه `.grok/skills/` را به‌عنوان `کتابچه راهنمای عملیات تخصصی (Playbooks)` در نظر بگیرید.

---

## تمرین عملی / Hands-on Exercise

فهرست زیر را دسته‌بندی کنید (Rule / Skill / Context / CLI Flag):
1. راهنمای نوشتن Prisma Migration بدون Downtime
2. نام پکیج منیجر پروژه (`pnpm`)
3. خروجی Stack Trace یک خطای 500 از محیط Staging
4. محدود کردن تعداد دورهای عامل در GitHub Actions

---

## منابع رسمی / References
- [AGENTS.md](https://docs.grok.com/build/features/project-rules)
- [Skills, Plugins & Marketplaces](https://docs.grok.com/build/features/skills-plugins-marketplaces)
