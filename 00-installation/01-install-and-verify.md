# نصب، به‌روزرسانی و بررسی سلامت محیط
# Install, Update & Environment Verification

> **وضعیت / Status:** قابلیت رسمی (تأییدشده در `grok 2.0.31` و مستندات رسمی `docs.grok.com/build/overview`)

---

## مفهوم (فارسی)

**Grok CLI** (به‌طور رسمی **Grok Build TUI**) یک باینری بومی (Native Binary) است که مستقیماً در ترمینال اجرا می‌شود و برخلاف ابزارهای صرفاً مبتنی بر Node.js، نیازی به نصب سنگین وابستگی‌های جانبی ندارد.

### پیش‌نیازهای رسمی
- **سیستم‌عامل:** لینوکس (`x86_64` یا `arm64`) با **glibc 2.28 یا جدیدتر** (توزیع‌هایی مانند Manjaro، Arch، Ubuntu و Fedora پشتیبانی می‌شوند؛ توزیع‌های مبتنی بر `musl` مثل Alpine Linux پشتیبانی **نمی‌شوند**)، macOS (Apple Silicon یا Intel)، یا Windows (از طریق PowerShell یا WSL).
- **حساب کاربری:** حساب SpaceXSI برای ورود با مرورگر یا Device Auth، یا کلید API از کنسول xAI (`XAI_API_KEY`).
- **ترمینال استاندارد:** ترمینالی با پشتیبانی از رنگ‌های 256/TrueColor و کدهای استاندارد (مانند Kitty، Alacritty، Foot، WezTerm و غیره در محیط Sway/Wayland).

پس از نصب با اسکریپت رسمی، باینری در `~/.local/bin/grok` قرار می‌گیرد و دو نام مستعار (Alias/Symlink) به نام‌های `agent` و `gork` نیز در کنار آن ساخته می‌شود.

---

## Concept (English)

**Grok CLI** (officially **Grok Build TUI**) is a native terminal binary distributed via xAI's unified installer.

### Official Requirements
- **OS:** Linux (`x86_64` or `arm64`) with **glibc 2.28+** (Manjaro, Arch, Ubuntu, Fedora are supported; `musl`-based distros like Alpine are **not** supported), macOS (Apple Silicon or Intel), or Windows (PowerShell or WSL).
- **Account:** A SpaceXSI account (browser or device-code login) or an `XAI_API_KEY` for API/CI usage.
- **Terminal:** A modern terminal emulator (e.g., Foot, Kitty, Alacritty, WezTerm on Sway/Wayland).

The official installer places the binary at `~/.local/bin/grok` and also creates convenience aliases `agent` and `gork`.

---

## مثال‌های عملی و دستورات واقعی / Practical Examples & Real CLI Commands

### ۱. دستور نصب رسمی (لینوکس و macOS) / Official Install Command
```bash
curl -fsSL https://x.ai/cli/unified/install.sh | bash
```

### ۲. بررسی نصب، مسیر و نسخه / Verify Installation, Path & Version
```bash
which grok agent gork
grok --version
```

**خروجی مورد انتظار / Expected Output (on galaxy-pc):**
```text
/home/ojvar/.local/bin/grok
/home/ojvar/.local/bin/agent
/home/ojvar/.local/bin/gork
grok 2.0.31 (6601fc1d2a9d, public 1.0.122) [unified]
```

### ۳. بررسی سلامت ترمینال، کلیپ‌بورد و رنگ‌ها / Run Diagnostics
پیش از شروع کار روی محیط Wayland/Sway، حتماً دستور `doctor` را اجرا کنید (این دستور بدون شروع سشن و بدون مصرف توکن اجرا می‌شود):
```bash
grok doctor
```

### ۴. بررسی و نصب به‌روزرسانی‌ها / Check & Install Updates
```bash
# فقط بررسی وجود نسخه جدید بدون نصب / Check only
grok update --check

# نصب آخرین نسخه پایدار / Update to latest stable
grok update

# نصب یک نسخه مشخص / Install a specific version
grok update --version 2.0.31
```

### ۵. فعال‌سازی تکمیل خودکار شل / Shell Completions (Bash / Zsh / Fish)
```bash
# برای Bash
grok completions bash > ~/.local/share/bash-completion/completions/grok

# برای Zsh
grok completions zsh > ~/.zfunc/_grok
```

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **پیدا نشدن دستور `grok` پس از نصب:** اگر `~/.local/bin` در `$PATH` شل شما نباشد، ترمینال خطای `command not found` می‌دهد. یک ترمینال جدید باز کنید یا `export PATH="$HOME/.local/bin:$PATH"` را به `~/.bashrc` / `~/.zshrc` اضافه کنید.
- **تلاش برای نصب روی کانتینرهای Alpine Docker:** به دلیل وابستگی به `glibc >= 2.28`، در Dockerfileهایی که قصد اجرای `grok -p` در CI دارید، از ایمیج‌های مبتنی بر Debian/Ubuntu (مثل `node:22-bookworm-slim`) استفاده کنید نه `node:22-alpine`.

### بهترین روش‌ها / Best Practices
- در محیط‌های CI/CD که نمی‌خواهید CLI در پس‌زمینه دنبال آپدیت بگردد، متغیر محیطی `GROK_DISABLE_AUTOUPDATER=1` یا فلگ `--no-auto-update` را تنظیم کنید.
- در صورت بروز مشکل کپی/پیست در ترمینال‌های ریموت (SSH/tmux)، از دستور `grok wrap <command>` یا بررسی `grok doctor` استفاده کنید.

---

## تمرین عملی / Hands-on Exercise

1. در ترمینال سیستم خود دستورات زیر را اجرا کنید و مطمئن شوید خروجی بدون خطا است:
   ```bash
   grok --version
   grok doctor
   grok about --json
   ```
2. خروجی `grok doctor` را بررسی کنید: آیا پشتیبانی کلیپ‌بورد و TrueColor در ترمینال Sway شما فعال است؟

---

## منابع رسمی / References
- [Grok Build Terminal UI — Overview & Install](https://docs.grok.com/build/overview)
- [Terminal Support](https://docs.grok.com/build/cli/terminal-support)
- [CLI Reference](https://docs.grok.com/build/cli/reference)
