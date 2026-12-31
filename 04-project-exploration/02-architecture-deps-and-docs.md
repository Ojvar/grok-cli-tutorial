# کشف معماری، وابستگی‌ها و تولید مستندات فنی
# Mapping Architecture, Dependencies & Generating Technical Docs

> **وضعیت / Status:** جریان کاری پیشنهادی روی قابلیت‌های رسمی (`Ask» mode، `Plan» mode، `@file»، `grok export»)

---

## مفهوم (فارسی)

برای مهندسان ارشد، فهمیدن یک پروژه جدید معمولاً یعنی پاسخ به چهار سؤال کلیدی:
1. **معماری و جریان داده (Architecture & Data Flow):** درخواست از کجا وارد می‌شود، از چه Middleware/Guardهایی می‌گذرد و چگونه به دیتابیس/Redis می‌رسد؟
2. **وابستگی‌ها (Dependencies):** پکیج‌های کلیدی، نسخه‌ها، و وابستگی‌های خارجی (PostgreSQL، MongoDB، Redis، صف‌ها، سرویس‌های ثالث).
3. **ارتباط بین ماژول‌ها (Module Graph):** کدام ماژول‌ها به هم وابسته‌اند و آیا وابستگی چرخه‌ای (Circular Dependency) وجود دارد؟
4. **مستندسازی (Documentation):** تبدیل این تحلیل به فایل‌های ماندگار مثل `docs/ARCHITECTURE.md» یا `AGENTS.md» برای کل تیم.

---

## Concept (English)

Use structured exploration prompts to map entry points, external dependencies, inter-module relationships, and then persist the findings into versioned Markdown documentation.

---

## مثال‌های عملی و پرامپت‌های حرفه‌ای / Practical Prompts & Commands

### ۱. پرامپت کشف معماری و نقشه ماژول‌ها (در حالت `Ask»)
```text
Inspect @package.json and the `src/» directory. Produce:
1. A high-level architecture diagram in Mermaid showing how HTTP requests flow through guards, interceptors, services, repositories/ORM, and external services (Postgres/Redis/queues).
2. A table of all NestJS modules under `src/modules/» with their responsibilities, exported providers, and inter-module imports.
3. Any circular dependencies (`forwardRef») or tight coupling you notice.
Cite exact file paths for every claim.
```

### ۲. پرامپت تحلیل وابستگی‌ها و فایل‌های حیاتی
```text
Identify:
- Critical configuration and bootstrap files (env validation, DI wiring, DB/Redis setup)
- Outdated or overlapping dependencies in @package.json
- All environment variables referenced via `process.env» or `ConfigService» (list names only, never print secret values).
```

### ۳. تولید مستندات فنی در حالت `Plan» (چون Plan mode فقط اجازه ویرایش Markdown را می‌دهد!)
> **ترفند حرفه‌ای:** یادتان هست در **Plan mode**، Grok به‌طور رسمی **فقط اجازه ویرایش فایل‌های Markdown** را دارد؟ این ویژگی برای تولید یا به‌روزرسانی `README.md»، `docs/ARCHITECTURE.md» یا `AGENTS.md» فوق‌العاده امن است—حتی یک خط کد منبع نمی‌تواند تغییر کند!

```text
/plan Write a concise `docs/ARCHITECTURE.md» documenting the module graph, request lifecycle, database entities, and required environment variables (names only) based on our analysis above.
```

### ۴. خروجی گرفتن از کل تحلیل سشن به Markdown
```bash
grok sessions list
grok export <session-id> ./docs/onboarding-notes.md
```

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **پذیرفتن مستندات تولیدشده بدون راستی‌آزمایی مسیر فایل‌ها:** همیشه از Grok بخواهید برای هر ادعا مسیر دقیق فایل و نام سمبل را ذکر کند و سپس با `git diff» مستندات را مرور کنید.
- **نشت مقادیر `.env» در مستندات:** صریحاً قید کنید فقط *نام متغیرهای محیطی* (مانند `DATABASE_URL»، `REDIS_HOST») فهرست شوند، هرگز مقادیرشان.

### بهترین روش‌ها / Best Practices
- پس از پایان تحلیل یک پروژه جدید، خلاصه ۲۰ خطی آن را در `AGENTS.md» ذخیره کنید تا تمام سشن‌های بعدی شما و تیم بدون تکرار این تحلیل شروع شوند.

---

## تمرین عملی / Hands-on Exercise

1. در حالت `Ask»، از Grok بخواهید فهرست تمام متغیرهای محیطی استفاده‌شده در کدبیس یکی از پروژه‌های Node.js/NestJS شما را (فقط نام متغیر و مسیر فایل) استخراج کند.
2. نتیجه را با فایل `.env.example» پروژه مقایسه کنید و ببینید آیا متغیری از قلم افتاده است یا خیر.

---

## منابع رسمی / References
- [Plan Mode (Markdown-only edit gate)](https://docs.grok.com/build/features/plan-mode)
- [Sessions — grok export](https://docs.grok.com/build/features/sessions)
