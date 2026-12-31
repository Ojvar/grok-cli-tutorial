# جلوگیری از سرریز، فشرده‌سازی و کدبیس‌های بزرگ
# Overflow Prevention, Compaction & Large Codebases

> **وضعیت / Status:** قابلیت رسمی (`/compact`، `/new`، `/btw`، `/remember`، `/memory`، `/flush`، زیرعامل `explore`)

---

## مفهوم (فارسی)

در سشن‌های طولانی، پنجره کانتکست به تدریج پر می‌شود. وقتی کانتکست نزدیک به پر شدن است، دو اتفاق می‌افتد: یا Grok به‌طور **خودکار فشرده‌سازی (Auto-compact)** انجام می‌دهد، یا دقت پاسخ‌ها به دلیل انباشت اطلاعات قدیمی افت می‌کند.

### ۵ ابزار رسمی Grok برای کنترل سشن‌های طولانی و کدبیس‌های بزرگ
1. **`/compact [توضیح]`:** تاریخچه گفتگو را به‌صورت دستی فشرده می‌کند. نکته حرفه‌ای این است که می‌توانید به آن بگویید **چه چیزهایی را حفظ کند**!
2. **`/new` (یا `/clear`):** بهترین راه‌حل هنگام تغییر موضوع. یک سشن تازه و بدون نویز باز می‌کند.
3. **`/btw <سؤال>`:** برای پرسش‌های جانبی بدون اینکه جریان اصلی و کانتکست کار فعلی را به هم بزنید.
4. **زیرعامل‌ها (Subagents، به‌ویژه `explore`):** زیرعامل‌ها در یک **پنجره کانتکست مجزا** کدبیس بزرگ را جستجو می‌کنند و فقط **خلاصه نهایی** را به سشن اصلی برمی‌گردانند—در نتیجه کانتکست اصلی شما تمیز می‌ماند!
5. **حافظه بین‌سشنی (`/remember`، `/memory`، `/flush`، `grok memory clear`):** نکات ماندگار (مثل قوانین معماری یا نکات دیباگ) را از سشن جدا کرده و برای سشن‌های بعدی نگه می‌دارد.

---

## Concept (English)

In long-running sessions, tool outputs and old turns accumulate. Grok auto-compacts when the context window fills, but proactively managing context yields far better accuracy.

### Five Official Tools for Long Sessions & Large Codebases
1. **`/compact [hint]`:** Manually compresses conversation history while preserving specific details you name.
2. **`/new` (alias `/clear`):** Start a fresh session whenever you switch to an unrelated feature or bug.
3. **`/btw <question>`:** Ask a side question without interrupting or derailing the main task.
4. **Subagents (especially `explore`):** Run heavy codebase searches in an isolated child context window and return only a concise summary to your main session.
5. **Cross-session memory (`/remember`, `/memory`, `/flush`):** Persist durable takeaways across sessions without bloating one conversation; clear with `grok memory clear [--workspace|--global|--all]`.

---

## مثال‌های عملی و دستورات واقعی / Practical Examples & Real CLI Commands

### ۱. فشرده‌سازی هدفمند در میانه یک ریفکتور طولانی / Targeted Compaction
```text
/compact Keep the exact PostgreSQL migration plan, the list of modified NestJS DTOs, and the failing test name; drop earlier exploratory file reads.
```

### ۲. الگوی `جستجو در زیرعامل، کدنویسی در سشن اصلی` برای ریپوی بزرگ / Large Codebase Pattern
```text
Use an explore subagent to find every place where "tenantId" is extracted from JWT or headers across apps/ and libs/. Return only a concise table of file paths and line numbers.
```

### ۳. ذخیره نکته معماری در حافظه و شروع سشن تمیز / Persist Note & Reset
```text
/remember In takio-api, all tenant settings credentials are AES-encrypted via SettingsCryptoService; never store raw SMTP or SMS.ir secrets.
/flush
/new
```

### ۴. پاک‌سازی حافظه در صورت کهنه شدن اطلاعات / Clear Stale Memory
```bash
grok memory clear --workspace
# یا برای اجرای یک سشن بدون خواندن حافظه / Disable memory for one run
grok --no-memory
```

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **صبر کردن تا ۱۰۰٪ پر شدن کانتکست:** پیش از اینکه مدل مجبور به Auto-compact اضطراری شود، هر زمان یک فاز تمام شد و Git commit زدید، خودتان `/compact` یا `/new` بزنید.
- **نگه‌داشتن مسیرهای بن‌بست در گفتگو:** اگر یک رویکرد اشتباه را ۱۵ دقیقه امتحان کردید و شکست خورد، با `/rewind` به قبل از بن‌بست برگردید تا مدل مدام تحت تأثیر کدهای اشتباه قبلی نباشد.

### بهترین روش‌ها / Best Practices
- **قانون یک تسک = یک سشن:** یک سشن برای پیاده‌سازی یک فیچر، یک سشن جدید برای فیچر بعدی.
- برای کدبیس‌های مونو‌ریپو، در هر پکیج یک `AGENTS.md` کوتاه و تخصصی بگذارید (ماژول ۰۳) تا Grok هنگام ورود به هر پکیج فوراً معماری آن را بداند.

---

## تمرین عملی / Hands-on Exercise

1. در یک سشن آزمایشی، ۳ سؤال متوالی بپرسید و سپس `/context` را اجرا کنید.
2. دستور `/compact Keep only the final architecture summary` را اجرا کنید و دوباره `/context` بزنید تا کاهش مصرف کانتکست را ببینید.

---

## منابع رسمی / References
- [Sessions — Compacting & Rewinding](https://docs.grok.com/build/features/sessions)
- [Subagents](https://docs.grok.com/build/features/subagents)
- [Modes & Commands — /remember, /memory, /flush](https://docs.grok.com/build/modes-and-commands)
