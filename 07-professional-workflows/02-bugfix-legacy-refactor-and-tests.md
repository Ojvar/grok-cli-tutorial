# رفع باگ، ریفکتور کد قدیمی و تست‌نویسی
# Bug Fixing, Legacy Refactoring & Unit/Integration Testing

> **وضعیت / Status:** جریان کاری پیشنهادی روی قابلیت‌های رسمی (`Ask`، `/plan`، `/goal`، اجرای تست در شل)

---

## مفهوم (فارسی)

### ۱. جریان کاری رفع باگ (Bug Fixing — Red → Green → Verify)
1. **بازتولید (Reproduce):** خطا و دستور دقیق بازتولید را بدهید.
2. **تشخیص ریشه‌ای (Diagnose):** از Grok بخواهید قبل از ویرایش، علت ریشه‌ای را توضیح دهد.
3. **تست شکست‌خورده (Red):** ابتدا یک Unit/Integration Test بنویسد که باگ را بازتولید کند و شکست بخورد.
4. **اصلاح حداقل (Green):** کوچک‌ترین تغییر لازم را اعمال کند تا تست جدید و کل Suite سبز شوند.

### ۲. ریفکتور کد قدیمی (Legacy Refactoring — Characterization Tests First)
کدهای قدیمی معمولاً تست ندارند. پیش از هرگونه ریفکتور:
1. ابتدا در حالت `Ask` رفتار فعلی کد قدیمی و تمام مصرف‌کنندگانش (Callers) را استخراج کنید.
2. یک لایه **Characterization Test** بنویسید که رفتار فعلی را قفل کند (و Commit کنید).
3. سپس با `/plan` ریفکتور را به گام‌های کوچک بشکنید و پس از هر گام تست‌ها را اجرا کنید.

### ۳. نوشتن تست‌های Unit و Integration (Jest / Vitest / Supertest)
به Grok بگویید چه **حالت‌های مرزی (Edge Cases)** و **قراردادهای خطا** باید تست شوند، نه فقط `برای این سرویس تست بنویس`!

---

## Concept (English)

- **Bug fixing:** Reproduce → explain root cause → add failing regression test → minimal fix → verify full suite.
- **Legacy refactoring:** Map callers in `Ask` mode → add characterization tests first (commit) → refactor in small verified steps.
- **Unit & integration tests:** Specify exact edge cases, mocking boundaries (mock external HTTP/SMTP, keep validation/business logic real), and test runner commands.

---

## مثال‌های عملی / Practical Examples

### مثال ۱: نوشتن تست‌های Unit و Integration برای سرویس NestJS
```text
Write unit and integration tests for @src/modules/messaging/message.service.ts:

1. Unit tests (`message.service.spec.ts`):
   - Mock only the provider registry and tenant settings repository.
   - Cover: enabled SMS.ir provider, disabled provider (throws BadRequestException), missing credentials, provider network failure (logged & rethrown consistently).
2. Integration test (`test/messaging.e2e-spec.ts`):
   - Use NestJS `Test.createTestingModule` + Supertest.
   - Verify `POST /dev/messaging/send` returns 400 on invalid payload and 404 when `NODE_ENV=production`.

Run `npx jest src/modules/messaging/message.service.spec.ts` and fix any failures.
```

### مثال ۲: ریفکتور یک سرویس Legacy ۶۰۰ خطی
```text
/plan Refactor @src/legacy/order-processor.ts (600 lines) into focused, testable services without changing any exported function signatures.
Phase 1: Add characterization tests in `src/legacy/order-processor.spec.ts` covering all current branches and verify they pass.
Phase 2: Extract tax calculation and discount rules into pure functions with strict TypeScript types.
Phase 3: Extract persistence calls behind an interface for dependency inversion.
```

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **اجازه دادن به عامل برای تغییر Assertion تست جهت سبز شدن آن!** هنگام بررسی Diff، همیشه مطمئن شوید اگر تستی تغییر کرده، علتش تغییر نیازمندی بوده نه دور زدن باگ.
- **Mock کردن بیش از حد (Over-mocking):** اگر همه چیز را Mock کنید، تست فقط Mockها را تست می‌کند نه منطق واقعی را.

### بهترین روش‌ها / Best Practices
- از Grok بخواهید خروجی `npx jest <specific-file>` را مستقیماً در همان سشن اجرا کند و تا سبز شدن واقعی گزارش اتمام ندهد.

---

## تمرین عملی / Hands-on Exercise

1. یک سرویس بدون تست یا کم‌تست در پروژه خود پیدا کنید و با الگوی مثال ۱، یک پرامپت دقیق با حداقل ۴ حالت مرزی (Edge Case) برای آن بنویسید.

---

## منابع رسمی / References
- [Modes & Commands — /goal](https://docs.grok.com/build/modes-and-commands)
- [Plan Mode](https://docs.grok.com/build/features/plan-mode)
