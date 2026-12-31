# مدیریت سشن‌ها و شروع کار در پروژه موجود
# Sessions & Working in an Existing Project

> **وضعیت / Status:** قابلیت رسمی (تأییدشده در `docs.grok.com/build/features/sessions` و `grok sessions --help`)

---

## مفهوم (فارسی)

Grok CLI به‌طور خودکار هر گفتگو (پرامپت‌ها، پاسخ‌ها، فراخوانی ابزارها و لیست Todoها) را به‌صورت یک **Session** روی دیسک ذخیره می‌کند. سشن‌ها در حالت TUI، Headless و ACP سازگارند—یعنی می‌توانید کاری را در Headless شروع کنید و بعداً در TUI با `grok -r <id>` ادامه دهید.

### چرخه حیات یک سشن در پروژه واقعی
- **شروع (Start):** `grok` در ریشه ریپوزیتوری.
- **ادامه (Continue / Resume):** `grok -c` (آخرین سشن همین پوشه) یا `grok -r <id|title>` یا دستور `/resume` درون TUI.
- **نام‌گذاری (Rename):** درون TUI با `/rename feat-otp-email` تا بعداً راحت‌تر پیدایش کنید.
- **انشعاب (Fork):** با `/fork --worktree` می‌توانید از وسط یک گفتگو شاخه بگیرید و دو راه‌حل متفاوت را به‌صورت موازی در دو Git Worktree مجزا امتحان کنید.
- **بازگشت (Rewind):** با `/rewind` (یا `Esc Esc` در حالت بیکار) تاریخچه گفتگو را به یک پرامپت قبلی برگردانید.
  > **هشدار بسیار مهم:** `/rewind` فقط **تاریخچه گفتگو** را برمی‌گرداند و **تغییرات فایل‌های دیسک را برنمی‌گرداند**! برای برگرداندن فایل‌ها همیشه از `git checkout` یا `git restore` استفاده کنید.
- **خروجی گرفتن و بایگانی (Export / Delete):** `grok export <id> notes.md` برای تبدیل سشن به مستندات Markdown.

---

## Concept (English)

Grok automatically persists every conversation—prompts, responses, tool calls, and session todos—to disk. Sessions are portable across TUI, headless, and ACP runs.

### Session Lifecycle
- **Start:** Run `grok` in your project root.
- **Continue / Resume:** `grok -c` (most recent for cwd), `grok -r <id|title>`, or `/resume` inside the TUI.
- **Rename:** `/rename <title>` (alias `/title`) for easy lookup later.
- **Fork:** `/fork --worktree` branches the current conversation into a peer agent running in an isolated git worktree.
- **Rewind:** `/rewind` (or `Esc Esc` when idle) truncates conversation history back to an earlier prompt.
  > **Critical caveat:** `/rewind` does **not** revert files on disk—use `git restore` / `git reset` to undo file edits.
- **Housekeeping:** `grok sessions list`, `grok sessions search <query>`, `grok sessions delete <id>`, and `grok export <id> [file]`.

---

## مثال‌های عملی و دستورات واقعی / Practical Examples & Real CLI Commands

```bash
# لیست سشن‌های اخیر پوشه فعلی / List recent sessions for cwd
grok sessions list

# جستجو در عنوان و پرامپت سشن‌ها / Search sessions
grok sessions search "prisma"

# ادامه آخرین سشن همین پروژه / Continue most recent session
grok -c

# انشعاب از یک سشن قبلی بدون تغییر سشن اصلی / Fork when resuming
grok -r <session-id> --fork-session

# خروجی گرفتن از کل گفتگو به فایل Markdown (مناسب مستندسازی یا گزارش باگ)
grok export <session-id> ./session-log.md
```

### جریان پیشنهادی اولین ورود به یک پروژه موجود / Recommended First Run in an Existing Repo
1. وضعیت Git را تمیز کنید (`git status`).
2. `grok` را در ریشه پروژه اجرا کنید و با `Shift+Tab` به حالت **Ask** بروید.
3. بپرسید:
   ```text
   Explain this repo's architecture, entry points, database layer, and how to run tests. Do not modify any files.
   ```
4. پس از اطمینان از درک صحیح Grok، نام سشن را با `/rename onboarding-analysis` ذخیره کنید یا با `/new` یک سشن تمیز برای اولین تسک کدنویسی باز کنید.

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **تصور اینکه `/rewind` تغییرات کد را undo می‌کند:** اگر کد اشتباهی نوشته شده، هم `git restore .` (یا `git diff` برای بررسی) را اجرا کنید و هم `/rewind` بزنید تا مدل دیگر خطای قبلی را در تاریخچه نبیند.
- **انجام ۵ تسک نامرتبط در یک سشن واحد:** هر فیچر یا باگ جدید باید سشن جدید (`/new`) داشته باشد تا کانتکست آلوده نشود.

### بهترین روش‌ها / Best Practices
- از `/rename` در ابتدای سشن‌های مهم استفاده کنید تا در `/sessions` و `grok sessions list` سریع پیدا شوند.
- برای کارهای طولانی روی سرور ریموت که ممکن است اتصال SSH قطع شود، از زیرفرمان `grok persist` (تأییدشده در `grok --help`) استفاده کنید.

---

## تمرین عملی / Hands-on Exercise

1. در ترمینال، فهرست سشن‌های موجود (در صورت وجود) را با `grok sessions list` بررسی کنید.
2. خروجی `grok persist --help` را بخوانید تا با نحوه نگه‌داری سشن هنگام قطع اتصال SSH آشنا شوید.

---

## منابع رسمی / References
- [Sessions](https://docs.grok.com/build/features/sessions)
- [Worktrees](https://docs.grok.com/build/features/worktrees)
