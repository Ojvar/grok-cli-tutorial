# دیباگ خطاها، کار با Git، تست‌ها و `/goal»
# Debugging, Git, Testing & Autonomous Goals

> **وضعیت / Status:** قابلیت رسمی (`grok -w» Worktrees، `/goal»، اجرای شل و تست) + جریان کاری پیشنهادی

---

## مفهوم (فارسی)

قدرت واقعی یک عامل ترمینالی در **حلقه `دیباگ ← ویرایش ← اجرای تست»** و کار مستقیم با **Git** است.

### ۱. دیباگ علمی با Grok
به جای دادن یک خطا بدون زمینه، **پیام خطای کامل + دستور بازتولید + فایل‌های مرتبط** را بدهید و بخواهید اول **علت ریشه‌ای (Root Cause)** را اثبات کند و تستِ شکست‌خورده (Regression Test) بنویسد، سپس آن را رفع کند.

### ۲. کار با Git و Git Worktrees (`grok -w»)
- Grok می‌تواند `git status»، `git diff»، `git log»، ساخت شاخه و نوشتن پیام Commit را (با تأیید شما) انجام دهد.
- قابلیت رسمی **Worktrees (`grok -w»)**: یک checkout واقعی و ایزوله از مخزن Git می‌سازد تا بتوانید بدون خراب کردن شاخه فعلی خود، یک باگ یا ریفکتور را در سشن موازی پیش ببرید!

### ۳. اجرای هدف‌محور چنددوره‌ای (`/goal»)
دستور رسمی `/goal <objective>» به Grok اجازه می‌دهد تا رسیدن به یک **معیار پایان قابل راستی‌آزمایی** (مثلاً سبز شدن تمام تست‌ها و Typecheck) در چند دور متوالی کار کند و در پایان خودش کارش را ممیزی (Audit) نماید.
- `/goal status»: وضعیت، توکن مصرفی و زمان سپری‌شده
- `/goal pause» / `/goal resume»: توقف و ادامه

---

## Concept (English)

Grok shines in the **debug → edit → run test** loop and isolated Git workflows:
- **Root-cause debugging:** Provide the exact stack trace and reproduction command; ask for a failing regression test first, then the fix.
- **Git Worktrees (`grok -w»):** Launch isolated git checkouts so parallel tasks never collide with your main working tree.
- **Goals (`/goal»):** Give Grok a verifiable end state (e.g., passing tests + typecheck) and let it iterate autonomously with built-in self-auditing.

---

## مثال‌های عملی و دستورات واقعی / Practical Examples & Real CLI Commands

### ۱. شروع یک سشن دیباگ در Worktree ایزوله از روی شاخه `main»
```bash
grok -w --ref main "Reproduce and fix the failing Redis cache invalidation test in src/cache/cache.service.spec.ts"
```

### ۲. پرامپت دیباگ استاندارد (TDD-style Bugfix)
```text
Running `npx jest src/modules/auth/otp.service.spec.ts» fails with:
  TypeError: Cannot read properties of undefined (reading 'templateId') at otp.service.ts:84

Steps:
1. Read @src/modules/auth/otp.service.ts and reproduce the failure by running that exact Jest command.
2. Explain the root cause before editing.
3. Add a focused unit test covering the missing templateId case.
4. Implement the minimal fix and re-run Jest + `npm run typecheck».
```

### ۳. استفاده اصولی از `/goal» با معیار پایان دقیق
```text
/goal Migrate all DTO validation tests under src/modules/billing/ from moment.js to date-fns. Keep going until `npm run typecheck», `npm run lint», and `npx jest src/modules/billing/» all pass with zero warnings; do not change public HTTP response formats.
```

### ۴. مدیریت Worktreeها پس از اتمام کار
```bash
grok worktree list
grok worktree show <id>
grok worktree rm <id> --dry-run
grok worktree gc
```

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **نوشتن `/goal» مبهم (مثلاً `/goal Improve performance»):** بدون معیار پایان قابل اندازه‌گیری، عامل نمی‌داند چه زمانی متوقف شود.
- **اجازه دادن به `git push --force» یا `git reset --hard» بدون کنترل:** این دستورات را در قوانین `[permission] deny» مسدود کنید (ماژول ۰۶).

### بهترین روش‌ها / Best Practices
- برای رفع باگ‌های حساس در حین کار روی یک فیچر دیگر، به‌جای `git stash» کردن مداوم، از `grok -w --ref main» استفاده کنید.

---

## تمرین عملی / Hands-on Exercise

1. در یک ریپوی آزمایشی، دستور `grok worktree list» را اجرا کنید.
2. یک `/goal» با معیار پایان قابل راستی‌آزمایی برای پروژه خود طراحی کنید (بدون نیاز به اجرا اگر آماده نیستید) و بررسی کنید که سه جزء `هدف»، `شرط پایان قابل تست» و `محدودیت» را داشته باشد.

---

## منابع رسمی / References
- [Modes & Commands — /goal](https://docs.grok.com/build/modes-and-commands)
- [Worktrees](https://docs.grok.com/build/features/worktrees)
