# بررسی Pull Request، آماده‌سازی استقرار، Docker و CI/CD
# PR Review, Deployment Prep, Docker & CI/CD

> **وضعیت / Status:** قابلیت رسمی (`grok -p»، `--output-format json»، `--sandbox read-only»، `GROK_DISABLE_AUTOUPDATER») + جریان کاری پیشنهادی

---

## مفهوم (فارسی)

Grok CLI فقط برای نوشتن کد نیست؛ به‌عنوان یک مهندس DevOps و Full-Stack می‌توانید از آن در سه مرحله حیاتی پیش از تولید استفاده کنید:

1. **بازبینی Pull Request (PR Review):** با اجرای `git diff main...HEAD» در حالت `Ask» یا `grok -p --sandbox read-only»، قبل از باز کردن PR یک ممیزی امنیتی، کارایی (N+1، Memory Leak) و خوانایی بگیرید.
2. **آماده‌سازی استقرار و Docker (Deployment Prep & Docker):** بهینه‌سازی Multi-stage Dockerfile، تنظیم Healthcheckها، Graceful Shutdown در NestJS (`enableShutdownHooks»), و بررسی `docker-compose.yml».
3. **اتوماسیون در CI/CD (GitHub Actions / GitLab CI):** اجرای `grok -p» در حالت Headless با `XAI_API_KEY»، پروفایل `--sandbox read-only»، خروجی `--output-format json» و محدودیت `--max-turns».

---

## Concept (English)

Use Grok CLI across pre-release DevOps workflows:
1. **Local PR Review:** Audit `git diff main...HEAD» in `Ask» mode or read-only headless mode before pushing.
2. **Docker & Release Prep:** Audit multi-stage builds, non-root users, healthchecks, graceful shutdown, and migration safety.
3. **CI/CD Pipelines:** Run `grok -p» headlessly using `XAI_API_KEY», `GROK_DISABLE_AUTOUPDATER=1», `--sandbox read-only», and `--output-format json».

---

## مثال‌های عملی و دستورات واقعی / Practical Examples & Real CLI Commands

### ۱. بازبینی سریع PR محلی قبل از Push (با `grok -p» و قفل فقط‌خواندنی)
```bash
git diff main...HEAD | grok -p   "Review this git diff for a NestJS + PostgreSQL backend. Flag only real bugs, security/tenant-isolation issues, missing migrations, or breaking API changes. Group by severity."   --sandbox read-only   --max-turns 3
```

### ۲. نمونه گام GitHub Actions برای بازبینی خودکار PR با Grok CLI
> **نکته رسمی:** ایمیج کانتینر باید مبتنی بر glibc 2.28+ (مثل `ubuntu-latest») باشد نه Alpine. کلید `XAI_API_KEY» را از GitHub Secrets بخوانید.

```yaml
name: Grok PR Audit
on:
  pull_request:
    types: [opened, synchronize]

jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Install Grok CLI
        run: curl -fsSL https://x.ai/cli/unified/install.sh | bash

      - name: Run Read-Only Diff Audit
        env:
          PATH: /home/runner/.local/bin:${{ env.PATH }}
          XAI_API_KEY: ${{ secrets.XAI_API_KEY }}
          GROK_DISABLE_AUTOUPDATER: "1"
        run: |
          git diff origin/${{ github.base_ref }}...HEAD > pr.diff
          grok -p "Review pr.diff for security vulnerabilities, secret leaks, and SQL/migration risks. Return JSON with {severity, file, message}."             --sandbox read-only             --output-format json             --max-turns 4 > grok-audit.json
          cat grok-audit.json
```

### ۳. پرامپت آماده‌سازی استقرار و ممیزی Docker (در حالت `Ask»)
```text
Inspect @Dockerfile, @docker-compose.yml, and @src/main.ts for production readiness:
1. Verify multi-stage build, non-root USER, and minimal runtime image (Debian slim, not full build toolchain).
2. Verify NestJS calls `app.enableShutdownHooks()» so SIGTERM drains PostgreSQL/Redis connections cleanly.
3. Check for any hardcoded secrets or development flags (e.g. `IS_DEVELOPMENT=true» or `synchronize: true» in ORM).
Do not modify files; produce a prioritized deployment checklist.
```

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **اجرای `grok -p» در CI بدون `--sandbox read-only» و `--max-turns»:** همیشه در CI هر دو فلگ را بگذارید تا هم ایمنی تضمین شود و هم سقف مصرف توکن کنترل گردد.
- **نصب Grok CLI داخل ایمیج Docker مبتنی بر Alpine:** به دلیل `musl»، باینری رسمی اجرا نمی‌شود؛ از `ubuntu-latest» یا `debian:bookworm-slim» استفاده کنید.

### بهترین روش‌ها / Best Practices
- برای اسکریپت‌های خودکار که نیاز به خروجی قابل پارس دارند، از `--output-format json» همراه با `--json-schema» (تأییدشده در `grok --help» نسخه 2.0.31) استفاده کنید.

---

## تمرین عملی / Hands-on Exercise

1. روی یکی از شاخه‌های کاری خود، دستور محلی `git diff main...HEAD | head -n 50» را ببینید و اسکریپت PR Review مثال ۱ را برای استانداردهای تیم خود سفارشی کنید.

---

## منابع رسمی / References
- [Headless & Scripting](https://docs.grok.com/build/cli/headless-scripting)
- [Sandbox](https://docs.grok.com/build/features/sandbox)
- [Grok Build Overview — Requirements](https://docs.grok.com/build/overview)
