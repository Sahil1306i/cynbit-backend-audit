/**
 * REFERENCE IMPLEMENTATION — NOT Cynbit's actual source code.
 *
 * Illustrative Next.js App Router POST route handler (`app/api/.../route.ts`)
 * using standard Web Request/Response APIs.
 *
 * IMPORTANT: This handler validates payloads ONLY. It does NOT connect to a
 * database or submit applications to any external service.
 */

import {
  validateInternshipApplication,
  type ValidatedInternshipApplication,
  type ValidationErrorMap,
} from "./validation.ts";

export interface SafeLogEvent {
  requestId: string;
  event:
    | "invalid_content_type"
    | "payload_too_large"
    | "malformed_json"
    | "invalid_request_structure"
    | "validation_failed"
    | "validation_succeeded"
    | "unexpected_error";
  status: number;
  /** Only field NAMES are logged — never applicant values or PII. */
  invalidFields?: string[];
}

export interface HandlerDependencies {
  logger?: (entry: SafeLogEvent) => void;
  /** Optional persistence boundary hook; omitted in standalone reference mode. */
  onValidated?: (application: ValidatedInternshipApplication, requestId: string) => Promise<void>;
  referenceYear?: number;
  maxBodyBytes?: number;
}

const DEFAULT_MAX_BODY_BYTES = 16 * 1024; // 16 KB

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function createRequestId(): string {
  return crypto.randomUUID();
}

function defaultLogger(entry: SafeLogEvent): void {
  console.info(JSON.stringify(entry));
}

/** Checks that the MIME type token is `application/json` (allowing optional parameters like `; charset=utf-8`). */
function isJsonContentType(headerValue: string | null): boolean {
  if (!headerValue) return false;
  const mediaType = headerValue.split(";")[0]?.trim().toLowerCase();
  return mediaType === "application/json";
}

type ReadBodyResult =
  | { ok: true; text: string }
  | { ok: false; reason: "too_large" | "read_error" };

/**
 * Reads the request body incrementally via Web Streams, cancelling and rejecting
 * with `too_large` as soon as cumulative bytes exceed `maxBytes` so oversized
 * payloads are never buffered completely in memory.
 */
async function readBodyWithLimit(request: Request, maxBytes: number): Promise<ReadBodyResult> {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader !== null) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      if (request.body) {
        await request.body.cancel().catch(() => {});
      }
      return { ok: false, reason: "too_large" };
    }
  }

  if (!request.body) {
    return { ok: true, text: "" };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;

      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => {});
        return { ok: false, reason: "too_large" };
      }

      chunks.push(value);
    }
  } catch {
    return { ok: false, reason: "read_error" };
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return { ok: true, text: new TextDecoder("utf-8").decode(combined) };
}

export async function handleInternshipApplicationPost(
  request: Request,
  deps: HandlerDependencies = {},
): Promise<Response> {
  const requestId = createRequestId();
  const log = deps.logger ?? defaultLogger;
  const maxBodyBytes = deps.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES;

  if (!isJsonContentType(request.headers.get("content-type"))) {
    log({ requestId, event: "invalid_content_type", status: 415 });
    return jsonResponse(
      {
        status: "error",
        message: "Content-Type must be application/json.",
        requestId,
      },
      415,
    );
  }

  const bodyResult = await readBodyWithLimit(request, maxBodyBytes);
  if (!bodyResult.ok) {
    if (bodyResult.reason === "too_large") {
      log({ requestId, event: "payload_too_large", status: 413 });
      return jsonResponse(
        { status: "error", message: "Request payload exceeds allowed size.", requestId },
        413,
      );
    }
    log({ requestId, event: "malformed_json", status: 400 });
    return jsonResponse(
      { status: "error", message: "Unable to read request body.", requestId },
      400,
    );
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(bodyResult.text);
  } catch {
    log({ requestId, event: "malformed_json", status: 400 });
    return jsonResponse(
      { status: "error", message: "Request body contains malformed JSON.", requestId },
      400,
    );
  }

  const result = validateInternshipApplication(parsedBody, {
    referenceYear: deps.referenceYear,
  });

  if (!result.ok) {
    if (result.requestErrors?.length) {
      log({ requestId, event: "invalid_request_structure", status: 400 });
      return jsonResponse(
        {
          status: "invalid_request",
          message: result.requestErrors[0],
          requestErrors: result.requestErrors,
          requestId,
        },
        400,
      );
    }

    const errors: ValidationErrorMap = result.errors;
    log({
      requestId,
      event: "validation_failed",
      status: 422,
      invalidFields: Object.keys(errors),
    });
    return jsonResponse(
      {
        status: "validation_failed",
        message: "Please review the highlighted fields.",
        errors,
        requestId,
      },
      422,
    );
  }

  try {
    // ------------------------------------------------------------------
    // PERSISTENCE BOUNDARY (not implemented in this reference example):
    // In production, persist `result.data` via a parameterized repository
    // query or internal service here, enforce rate limiting upstream, and
    // record consent timestamp + privacy policy version.
    // ------------------------------------------------------------------
    if (deps.onValidated) {
      await deps.onValidated(result.data, requestId);
    }

    log({ requestId, event: "validation_succeeded", status: 200 });

    return jsonResponse(
      {
        status: "validated",
        message: "Payload passed validation (reference handler: no application was saved).",
        persisted: false,
        requestId,
        normalizedSummary: {
          track: result.data.track,
          graduationYear: result.data.graduationYear,
          agreedToTerms: result.data.agreedToTerms,
          hasMessage: result.data.message !== undefined,
        },
      },
      200,
    );
  } catch {
    // Never leak stack traces, internal error messages, or applicant PII.
    log({ requestId, event: "unexpected_error", status: 500 });
    return jsonResponse(
      {
        status: "error",
        message: "An unexpected error occurred. Please try again later.",
        requestId,
      },
      500,
    );
  }
}

/** Next.js App Router drop-in export: `export const POST = ...` */
export const POST = (request: Request): Promise<Response> =>
  handleInternshipApplicationPost(request);
