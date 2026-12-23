# 02 — Server-Side Form Validation & Safe Request Handler

> **Disclaimer:** `validation.ts`, `handler.ts`, and `validation.test.ts` are standalone **reference implementations** using a fictional minimal internship application contract. They are **not** Cynbit's actual source code and **do not** persist applications or connect to any database.

---

## 1. Problem Statement
Public intake forms (especially `/internship`, which accepts personal, academic, URL, and consent fields) need consistent, predictable validation and safe server-side error handling to protect data integrity and applicant privacy.

## 2. Finding & Evidence Reference
- **Finding:** `F-04` — Shared Form Data Contract & Progressive Validation Design
- **Evidence ID:** `E-13`

## 3. Observed Behaviour
In Phase 1 passive observation:
- All observed `<form>` elements (`/products`, `/bitelevate`, `/blog`, `/contact`, `/internship`) omit HTML `action` attributes (default `GET`) with `noValidate: false`.
- Several academic `<input>` and `<select>` controls on `/internship` lacked explicit `name` attributes in the DOM.
- *(Caveat from Phase 2: Because no forms were submitted, internal backend validation, transport method, and error handling remain `UNKNOWN`.)*

## 4. Proposed Improvement
Introduce a **shared, zero-dependency TypeScript validation module** (`validation.ts`) separated cleanly from a **Web-standard POST handler** (`handler.ts`) compatible with Next.js App Router Route Handlers (`app/api/.../route.ts`).

```text
BEFORE (Backend validation unknown)
  Browser Form ---> [Client State / Submission Handler: UNKNOWN]

AFTER (Proposed layered flow)
  Browser Form ---> POST JSON ---> handler.ts
                                      |-- Content-Type check (415)
                                      |-- Body size cap (413)
                                      |-- JSON parse check (400)
                                      |-- validateInternshipApplication() (422)
                                      |-- [Persistence Boundary — not implemented]
                                      |-- Safe 500 error handling + PII-free logs
```

## 5. Code Explanation
- **`validation.ts`**
  - Validates required fields (`fullName`, `email`, `university`, `graduationYear`, `track`, `portfolioUrl`, `agreedToTerms`) and optional `message`.
  - Rejects non-object top-level JSON (`null`, arrays, primitives) with `requestErrors` instead of assigning a field error to `fullName`.
  - Normalizes strings (trim, collapse internal spaces, lowercase email).
  - Enforces reasonable field length bounds (`FIELD_LIMITS`), integer graduation-year bounds (`referenceYear - 1` to `referenceYear + 5`), track allowlist (`backend`, `fullstack`, `ai-ml`, `qa`), `http:`/`https:` URL scheme restriction (blocking `javascript:` URLs), and explicit `agreedToTerms === true`.
  - Returns a typed discriminated union (`{ ok: true, data }` or `{ ok: false, requestErrors?, errors }`).
- **`handler.ts`**
  - Parses the `Content-Type` media type token strictly (`application/json`, allowing optional parameters such as `; charset=utf-8` while rejecting spoofed types with `415`).
  - Streams request bodies incrementally with a `Content-Length` pre-check and `ReadableStream` reader, cancelling immediately when exceeding `16 KB` (`413`) so oversized payloads are never buffered completely in memory.
  - Rejects malformed JSON and non-object top-level JSON with `400`, structured validation failures with `422`, and safe unexpected errors with `500`.
  - Returns `status: "validated"` with `persisted: false` — explicitly **not** claiming an application was submitted/saved.
  - Logs only request ID, event type, HTTP status, and invalid field **names** — never raw applicant values or PII.
  - Marks the exact persistence boundary via an optional `onValidated` hook.
- **`validation.test.ts`**
  - 16 unit tests using Node.js built-in `node:test` and `node:assert/strict` (zero extra runtime dependencies), covering valid normalization, required fields, non-object JSON, length/year boundaries, URL/track/consent rules, charset media types, `Content-Length` `413`, streaming chunk cancellation `413`, PII-safe logging, and safe `500` handling.

## 6. Example Sanitized Request & Response JSON

### Successful Validation (`200 OK` — validation only, not persisted)
**Request:**
```json
{
  "fullName": "  Aarav   Verma  ",
  "email": "  AARAV.VERMA@Example.EDU  ",
  "university": "Sample Institute of Technology",
  "graduationYear": 2027,
  "track": "BACKEND",
  "portfolioUrl": "https://portfolio.example.invalid/aarav",
  "message": "Interested in API design and testing.",
  "agreedToTerms": true
}
```
**Response (`200 OK`):**
```json
{
  "status": "validated",
  "message": "Payload passed validation (reference handler: no application was saved).",
  "persisted": false,
  "requestId": "00000000-0000-4000-8000-000000000000",
  "normalizedSummary": {
    "track": "backend",
    "graduationYear": 2027,
    "agreedToTerms": true,
    "hasMessage": true
  }
}
```

### Validation Failure (`422 Unprocessable Entity`)
**Request:**
```json
{
  "fullName": "A",
  "email": "invalid-email",
  "university": "Sample Institute",
  "graduationYear": 2020,
  "track": "unknown",
  "portfolioUrl": "javascript:alert(1)",
  "agreedToTerms": false
}
```
**Response (`422 Unprocessable Entity`):**
```json
{
  "status": "validation_failed",
  "message": "Please review the highlighted fields.",
  "errors": {
    "fullName": ["Full name must be at least 2 characters."],
    "email": ["Enter a valid email address."],
    "graduationYear": ["Graduation year must be between 2025 and 2031."],
    "track": ["Track must be one of: backend, fullstack, ai-ml, qa."],
    "portfolioUrl": ["Portfolio URL must start with http:// or https://."],
    "agreedToTerms": ["You must agree to the privacy terms before submitting."]
  },
  "requestId": "00000000-0000-4000-8000-000000000000"
}
```

## 7. Expected Benefits
- Single source of truth for validation rules across client UI and server handler.
- Consistent HTTP semantics (`400`, `413`, `415`, `422`, `500`) and clear field-level UX feedback.
- Reduced accidental PII leakage in server logs and error responses.

## 8. Trade-offs
- **Manual validation vs schema library:** Zero-dependency TypeScript keeps the example lightweight and transparent; a larger team with many forms might adopt a standard schema library (e.g., Zod) later to reduce boilerplate.
- **Strict bounds:** Regex email checks and graduation-year ranges should be reviewed against real applicant demographics so legitimate applicants (e.g., career switchers or older graduates) are not unfairly blocked.
- **Not a complete security layer:** Rate limiting, bot protection, database parameterization, and access controls must still be enforced in production.

## 9. Integration Guidance & Verification Approach
1. Add matching `name`, `id`, and `<label>` attributes to every form field on `/internship` and `/contact`.
2. Reuse `validateInternshipApplication()` on the client for instant feedback and in the server `POST` handler as the authoritative check.
3. Plug actual persistence logic into the marked persistence boundary, recording consent timestamp and privacy policy version.
4. Run tests and type checks from `recommendations/`:
   ```bash
   cd recommendations
   npm test
   npm run typecheck
   ```

### Compatibility Assumptions
- Node.js `22.18+` (for native TypeScript strip-types execution) or Next.js `14+`/`15+` App Router with TypeScript `5+`.
- Zero external runtime or test dependencies.
