# یادداشت‌های راستی‌آزمایی فنی / Technical Verification Notes

این سند دقیقاً مشخص می‌کند که کدام بخش‌های این دوره از روی باینری نصب‌شده در سیستم و کدام بخش‌ها از روی مستندات رسمی xAI راستی‌آزمایی شده‌اند.

This document records the exact CLI binary inspected and the official documentation sources verified while authoring this course.

---

## ۱. محیط بررسی‌شده / Inspected Local Environment

- **ماشین / Machine:** `galaxy-pc` (Manjaro Linux, Sway, glibc)
- **مسیر نصب / Install Path:** `~/.local/bin/grok` (با لینک‌ها/نام‌های مستعار `agent` و `gork`)
- **خروجی `grok --version`:** `grok 2.0.31 (6601fc1d2a9d, public 1.0.122) [unified]`
- **روش نصب / Install Method:** اسکریپت رسمی `curl -fsSL https://x.ai/cli/unified/install.sh | bash`
- **تاریخ بررسی / Verification Date:** 2026-12-31

---

## ۲. دستورات بررسی‌شده با `--help` / Subcommands Verified via `--help`

خروجی `grok --help` و `grok <subcommand> --help` برای تمام زیرفرمان‌های اصلی بررسی شد:
- Core & Info: `about`, `version`, `whoami`, `doctor`, `du`, `inspect`, `models`, `usage`, `update`, `completions`
- Auth & Setup: `login`, `logout`, `setup`, `team`
- Sessions & Memory: `sessions`, `export`, `memory`, `persist`, `trace`
- Agents & Automation: `agent` (`stdio`, `headless`), `dashboard`, `worktree`, `automations`, `cloud`, `env`, `leader`, `agent-host`, `worker`
- Extensions: `mcp`, `plugin`, `generate-rule`
- Utilities: `wrap`, `clone`, `bedrock`

> **نکته درباره تفاوت‌های کوچک بین مستندات و نسخه 2.0.31 / Minor Differences Noted:**
> - در مستندات آنلاین (`docs.grok.com/build/cli/reference`) زیرفرمان `grok import` برای ایمپورت سشن‌های Claude Code ذکر شده، اما در نسخه محلی `2.0.31` در سطح TUI فرمان `/import-claude`، `/resume-claude` و `/resume-codex` موجود است و در لیست زیرفرمان‌های `grok --help` نسخه 2.0.31 `import` دیده نشد.
> - در نسخه `2.0.31`، فلگ `--output-format` مقادیر `plain`, `json`, `streaming-json`, `streaming-messages-json`, `stream-json` را می‌پذیرد (مستندات کوتاه شده معمولاً سه مقدار اول را نام می‌برند).
> - فلگ `--permission-mode` مقادیر `default`, `acceptEdits`, `auto`, `dontAsk`, `bypassPermissions`, `plan` را می‌پذیرد.
> - فلگ `--always-approve` در مستندات با نام مستعار `--yolo` نیز شناخته می‌شود؛ در `grok --help` نسخه `2.0.31` عنوان رسمی `--always-approve` است.

---

## ۳. مراجع رسمی مطالعه و تاییدشده / Official Documentation Verified

- Getting Started & Overview: https://docs.grok.com/build/overview
- Modes & Slash Commands: https://docs.grok.com/build/modes-and-commands
- CLI Reference: https://docs.grok.com/build/cli/reference
- Headless & Scripting (ACP): https://docs.grok.com/build/cli/headless-scripting
- Terminal Support: https://docs.grok.com/build/cli/terminal-support
- Keyboard Shortcuts: https://docs.grok.com/build/keyboard-shortcuts
- Plan Mode: https://docs.grok.com/build/features/plan-mode
- Sessions: https://docs.grok.com/build/features/sessions
- Background Tasks: https://docs.grok.com/build/features/background-tasks
- Subagents: https://docs.grok.com/build/features/subagents
- Workflows: https://docs.grok.com/build/features/workflows
- Worktrees: https://docs.grok.com/build/features/worktrees
- AGENTS.md / Project Rules: https://docs.grok.com/build/features/project-rules
- Skills, Plugins & Marketplaces: https://docs.grok.com/build/features/skills-plugins-marketplaces
- MCP Servers: https://docs.grok.com/build/features/mcp-servers
- Hooks: https://docs.grok.com/build/features/hooks
- Permissions: https://docs.grok.com/build/features/permissions
- Sandbox: https://docs.grok.com/build/features/sandbox
- Settings & Settings Reference: https://docs.grok.com/build/settings and https://docs.grok.com/build/settings/reference
- Enterprise & Authentication: https://docs.grok.com/build/enterprise

---

## ۴. مواردی که بدون ورود به حساب اجرا نشده‌اند / Not Executed (Auth-Protected)

طبق قوانین اجرایی دوره، هیچ ورود به حساب (Login)، اجرای تعاملی مصرف‌کننده اعتبار، یا تغییری در `~/.grok` انجام نشد. بنابراین خروجی‌های نمونه TUI در درس‌ها بر اساس مستندات رسمی xAI و ساختار شناخته‌شده باینری مستند شده‌اند و نه اجرای زنده یک سشن احرازهویت‌شده.
