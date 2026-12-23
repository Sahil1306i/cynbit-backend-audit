import test from "node:test";
import assert from "node:assert/strict";
import {
  FIELD_LIMITS,
  validateInternshipApplication,
} from "./validation.ts";
import {
  handleInternshipApplicationPost,
  type SafeLogEvent,
} from "./handler.ts";

const REFERENCE_YEAR = 2026;

function validPayload(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    fullName: "  Aarav   Verma  ",
    email: "  AARAV.VERMA@Example.EDU  ",
    university: "  Sample Institute   of Technology ",
    graduationYear: 2027,
    track: "BACKEND",
    portfolioUrl: " https://portfolio.example.invalid/aarav ",
    message: "  Interested in API design and testing.  ",
    agreedToTerms: true,
    ...overrides,
  };
}

function makeJsonRequest(body: unknown, contentType = "application/json"): Request {
  return new Request("https://app.example.invalid/api/internship-applications", {
    method: "POST",
    headers: { "Content-Type": contentType },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

test("1. accepts valid payload and normalizes fields", () => {
  const result = validateInternshipApplication(validPayload(), { referenceYear: REFERENCE_YEAR });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.fullName, "Aarav Verma");
    assert.equal(result.data.email, "aarav.verma@example.edu");
    assert.equal(result.data.university, "Sample Institute of Technology");
    assert.equal(result.data.graduationYear, 2027);
    assert.equal(result.data.track, "backend");
    assert.equal(result.data.portfolioUrl, "https://portfolio.example.invalid/aarav");
    assert.equal(result.data.message, "Interested in API design and testing.");
    assert.equal(result.data.agreedToTerms, true);
  }
});

test("2. omits optional empty message after trimming", () => {
  const result = validateInternshipApplication(validPayload({ message: "   " }), {
    referenceYear: REFERENCE_YEAR,
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal("message" in result.data, false);
  }
});

test("3. rejects missing required fields with structured field errors", () => {
  const result = validateInternshipApplication({}, { referenceYear: REFERENCE_YEAR });
  assert.equal(result.ok, false);
  if (!result.ok) {
    for (const key of [
      "fullName",
      "email",
      "university",
      "graduationYear",
      "track",
      "portfolioUrl",
      "agreedToTerms",
    ] as const) {
      assert.ok(result.errors[key]?.length, `expected error for ${key}`);
    }
  }
});

test("4. rejects invalid top-level JSON structures with request-level error", () => {
  for (const invalid of [null, [], "text", 42, true]) {
    const result = validateInternshipApplication(invalid, { referenceYear: REFERENCE_YEAR });
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.ok(result.requestErrors?.length, "expected requestErrors for non-object JSON");
      assert.deepEqual(result.errors, {});
    }
  }
});

test("5. rejects invalid email format and overly long email", () => {
  const badFormat = validateInternshipApplication(validPayload({ email: "not-an-email" }), {
    referenceYear: REFERENCE_YEAR,
  });
  assert.equal(badFormat.ok, false);
  if (!badFormat.ok) assert.ok(badFormat.errors.email?.length);

  const tooLongEmail = `${"a".repeat(FIELD_LIMITS.emailMax)}@example.com`;
  const overLimit = validateInternshipApplication(validPayload({ email: tooLongEmail }), {
    referenceYear: REFERENCE_YEAR,
  });
  assert.equal(overLimit.ok, false);
  if (!overLimit.ok) assert.ok(overLimit.errors.email?.length);
});

test("6. enforces fullName max length boundary", () => {
  const exactMax = validateInternshipApplication(
    validPayload({ fullName: "A".repeat(FIELD_LIMITS.fullNameMax) }),
    { referenceYear: REFERENCE_YEAR },
  );
  assert.equal(exactMax.ok, true);

  const overMax = validateInternshipApplication(
    validPayload({ fullName: "A".repeat(FIELD_LIMITS.fullNameMax + 1) }),
    { referenceYear: REFERENCE_YEAR },
  );
  assert.equal(overMax.ok, false);
  if (!overMax.ok) assert.ok(overMax.errors.fullName?.length);
});

test("7. enforces graduationYear boundaries and rejects non-integers", () => {
  assert.equal(
    validateInternshipApplication(validPayload({ graduationYear: 2025 }), { referenceYear: REFERENCE_YEAR }).ok,
    true,
  );
  assert.equal(
    validateInternshipApplication(validPayload({ graduationYear: 2031 }), { referenceYear: REFERENCE_YEAR }).ok,
    true,
  );
  assert.equal(
    validateInternshipApplication(validPayload({ graduationYear: 2024 }), { referenceYear: REFERENCE_YEAR }).ok,
    false,
  );
  assert.equal(
    validateInternshipApplication(validPayload({ graduationYear: 2032 }), { referenceYear: REFERENCE_YEAR }).ok,
    false,
  );
  assert.equal(
    validateInternshipApplication(validPayload({ graduationYear: 2027.5 }), { referenceYear: REFERENCE_YEAR }).ok,
    false,
  );
  assert.equal(
    validateInternshipApplication(validPayload({ graduationYear: "2027" }), { referenceYear: REFERENCE_YEAR }).ok,
    false,
  );
});

test("8. rejects unsafe URL schemes and unknown tracks", () => {
  const jsUrl = validateInternshipApplication(
    validPayload({ portfolioUrl: "javascript:alert(1)" }),
    { referenceYear: REFERENCE_YEAR },
  );
  assert.equal(jsUrl.ok, false);
  if (!jsUrl.ok) assert.ok(jsUrl.errors.portfolioUrl?.length);

  const badTrack = validateInternshipApplication(validPayload({ track: "devops-magic" }), {
    referenceYear: REFERENCE_YEAR,
  });
  assert.equal(badTrack.ok, false);
  if (!badTrack.ok) assert.ok(badTrack.errors.track?.length);
});

test("9. requires explicit boolean true for agreedToTerms", () => {
  const falseConsent = validateInternshipApplication(validPayload({ agreedToTerms: false }), {
    referenceYear: REFERENCE_YEAR,
  });
  assert.equal(falseConsent.ok, false);
  if (!falseConsent.ok) assert.ok(falseConsent.errors.agreedToTerms?.length);

  const stringConsent = validateInternshipApplication(validPayload({ agreedToTerms: "true" }), {
    referenceYear: REFERENCE_YEAR,
  });
  assert.equal(stringConsent.ok, false);
  if (!stringConsent.ok) assert.ok(stringConsent.errors.agreedToTerms?.length);
});

test("10. handler returns 200 validated (persisted=false) and logs no PII", async () => {
  const logs: SafeLogEvent[] = [];
  const res = await handleInternshipApplicationPost(makeJsonRequest(validPayload()), {
    referenceYear: REFERENCE_YEAR,
    logger: (entry) => logs.push(entry),
  });
  assert.equal(res.status, 200);
  const json = (await res.json()) as Record<string, unknown>;
  assert.equal(json.status, "validated");
  assert.equal(json.persisted, false);
  assert.equal(logs.length, 1);
  const serializedLog = JSON.stringify(logs[0]);
  assert.equal(serializedLog.includes("aarav"), false);
  assert.equal(serializedLog.includes("example.edu"), false);
});

test("11. handler accepts application/json with charset and rejects spoofed types", async () => {
  const logs: SafeLogEvent[] = [];
  const okWithCharset = await handleInternshipApplicationPost(
    makeJsonRequest(validPayload(), "Application/JSON; charset=utf-8"),
    { referenceYear: REFERENCE_YEAR, logger: (entry) => logs.push(entry) },
  );
  assert.equal(okWithCharset.status, 200);

  const patchType = await handleInternshipApplicationPost(
    makeJsonRequest(validPayload(), "application/json-patch+json"),
    { referenceYear: REFERENCE_YEAR, logger: (entry) => logs.push(entry) },
  );
  assert.equal(patchType.status, 415);

  const textSpoof = await handleInternshipApplicationPost(
    makeJsonRequest(validPayload(), "text/plain; note=application/json"),
    { referenceYear: REFERENCE_YEAR, logger: (entry) => logs.push(entry) },
  );
  assert.equal(textSpoof.status, 415);
});

test("12. handler returns 400 on malformed JSON and non-object JSON arrays", async () => {
  const logs: SafeLogEvent[] = [];
  const badJsonRes = await handleInternshipApplicationPost(makeJsonRequest("{broken-json"), {
    logger: (entry) => logs.push(entry),
  });
  assert.equal(badJsonRes.status, 400);

  const arrayJsonRes = await handleInternshipApplicationPost(makeJsonRequest([1, 2, 3]), {
    logger: (entry) => logs.push(entry),
  });
  assert.equal(arrayJsonRes.status, 400);
  const arrayBody = (await arrayJsonRes.json()) as {
    status: string;
    requestErrors?: string[];
  };
  assert.equal(arrayBody.status, "invalid_request");
  assert.ok(arrayBody.requestErrors?.length);
  assert.equal(logs[0].event, "malformed_json");
  assert.equal(logs[1].event, "invalid_request_structure");
});

test("13. handler rejects oversized Content-Length with 413 without reading body", async () => {
  const logs: SafeLogEvent[] = [];
  let pulledChunks = 0;
  const stream = new ReadableStream<Uint8Array>({
    pull() {
      pulledChunks += 1;
    },
  });

  const req = new Request("https://app.example.invalid/api/internship-applications", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Content-Length": "99999",
    },
    body: stream,
    duplex: "half",
  } as RequestInit);

  const res = await handleInternshipApplicationPost(req, {
    maxBodyBytes: 1024,
    logger: (entry) => logs.push(entry),
  });
  assert.equal(res.status, 413);
  assert.equal(logs[0].event, "payload_too_large");
  assert.equal(pulledChunks, 0);
});

test("14. handler stops streaming oversized body without buffering remaining chunks", async () => {
  const logs: SafeLogEvent[] = [];
  let chunksProduced = 0;
  let cancelled = false;
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      chunksProduced += 1;
      controller.enqueue(encoder.encode("x".repeat(600)));
      if (chunksProduced >= 10) {
        controller.close();
      }
    },
    cancel() {
      cancelled = true;
    },
  });

  const req = new Request("https://app.example.invalid/api/internship-applications", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: stream,
    duplex: "half",
  } as RequestInit);

  const res = await handleInternshipApplicationPost(req, {
    maxBodyBytes: 1000,
    logger: (entry) => logs.push(entry),
  });
  assert.equal(res.status, 413);
  assert.equal(cancelled, true);
  assert.ok(chunksProduced < 10, `expected early abort, produced ${chunksProduced} chunks`);
  assert.equal(logs[0].event, "payload_too_large");
});

test("15. handler returns 422 with field errors and logs only field names", async () => {
  const logs: SafeLogEvent[] = [];
  const res = await handleInternshipApplicationPost(
    makeJsonRequest(validPayload({ email: "secret-bad-email", agreedToTerms: false })),
    { referenceYear: REFERENCE_YEAR, logger: (entry) => logs.push(entry) },
  );
  assert.equal(res.status, 422);
  const json = (await res.json()) as { status: string; errors: Record<string, string[]> };
  assert.equal(json.status, "validation_failed");
  assert.ok(json.errors.email?.length);
  assert.ok(json.errors.agreedToTerms?.length);

  const serializedLog = JSON.stringify(logs[0]);
  assert.equal(serializedLog.includes("secret-bad-email"), false);
  assert.deepEqual(logs[0].invalidFields?.sort(), ["agreedToTerms", "email"]);
});

test("16. handler returns 500 safely without leaking thrown error details", async () => {
  const logs: SafeLogEvent[] = [];
  const res = await handleInternshipApplicationPost(makeJsonRequest(validPayload()), {
    referenceYear: REFERENCE_YEAR,
    logger: (entry) => logs.push(entry),
    onValidated: async () => {
      throw new Error("DB connection secret=xyz failed");
    },
  });
  assert.equal(res.status, 500);
  const text = await res.text();
  assert.equal(text.includes("secret=xyz"), false);
  assert.equal(text.includes("DB connection"), false);
  assert.equal(logs[0].event, "unexpected_error");
});
