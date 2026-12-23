/**
 * REFERENCE IMPLEMENTATION — NOT Cynbit's actual source code.
 *
 * Pure TypeScript validation and normalization module for a fictional,
 * minimal internship application form. Zero runtime dependencies.
 * Can be imported identically by client components and Next.js server handlers.
 */

export const ALLOWED_TRACKS = ["backend", "fullstack", "ai-ml", "qa"] as const;
export type InternshipTrack = (typeof ALLOWED_TRACKS)[number];

export interface InternshipApplicationInput {
  fullName?: unknown;
  email?: unknown;
  university?: unknown;
  graduationYear?: unknown;
  track?: unknown;
  portfolioUrl?: unknown;
  message?: unknown;
  agreedToTerms?: unknown;
}

export interface ValidatedInternshipApplication {
  fullName: string;
  email: string;
  university: string;
  graduationYear: number;
  track: InternshipTrack;
  portfolioUrl: string;
  message?: string;
  agreedToTerms: true;
}

export type ValidationErrorMap = Partial<Record<keyof InternshipApplicationInput, string[]>>;

export type ValidationResult =
  | { ok: true; data: ValidatedInternshipApplication }
  | { ok: false; requestErrors?: string[]; errors: ValidationErrorMap };

export const FIELD_LIMITS = {
  fullNameMin: 2,
  fullNameMax: 100,
  emailMax: 254,
  universityMin: 2,
  universityMax: 150,
  portfolioUrlMax: 300,
  messageMax: 1000,
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ALLOWED_URL_PROTOCOLS = new Set(["http:", "https:"]);

function addError(
  errors: ValidationErrorMap,
  field: keyof InternshipApplicationInput,
  message: string,
): void {
  if (!errors[field]) {
    errors[field] = [];
  }
  errors[field]!.push(message);
}

/** Trims leading/trailing whitespace and collapses internal runs of spaces. */
function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function getGraduationYearBounds(referenceYear: number): { min: number; max: number } {
  return {
    min: referenceYear - 1,
    max: referenceYear + 5,
  };
}

function isAllowedTrack(value: string): value is InternshipTrack {
  return (ALLOWED_TRACKS as readonly string[]).includes(value);
}

/**
 * Validates and normalizes an untrusted internship application payload.
 * Returns structured field-level errors without mutating the input object.
 */
export function validateInternshipApplication(
  rawInput: unknown,
  options: { referenceYear?: number } = {},
): ValidationResult {
  if (typeof rawInput !== "object" || rawInput === null || Array.isArray(rawInput)) {
    return {
      ok: false,
      requestErrors: ["Request body must be a JSON object."],
      errors: {},
    };
  }

  const input = rawInput as InternshipApplicationInput;
  const errors: ValidationErrorMap = {};
  const referenceYear = options.referenceYear ?? new Date().getUTCFullYear();
  const yearBounds = getGraduationYearBounds(referenceYear);

  // fullName (required)
  let fullName = "";
  if (typeof input.fullName !== "string") {
    addError(errors, "fullName", "Full name is required.");
  } else {
    fullName = normalizeText(input.fullName);
    if (fullName.length < FIELD_LIMITS.fullNameMin) {
      addError(errors, "fullName", `Full name must be at least ${FIELD_LIMITS.fullNameMin} characters.`);
    } else if (fullName.length > FIELD_LIMITS.fullNameMax) {
      addError(errors, "fullName", `Full name must be at most ${FIELD_LIMITS.fullNameMax} characters.`);
    }
  }

  // email (required, lowercased)
  let email = "";
  if (typeof input.email !== "string") {
    addError(errors, "email", "Email address is required.");
  } else {
    email = input.email.trim().toLowerCase();
    if (email.length === 0) {
      addError(errors, "email", "Email address is required.");
    } else if (email.length > FIELD_LIMITS.emailMax) {
      addError(errors, "email", `Email address must be at most ${FIELD_LIMITS.emailMax} characters.`);
    } else if (!EMAIL_PATTERN.test(email)) {
      addError(errors, "email", "Enter a valid email address.");
    }
  }

  // university (required)
  let university = "";
  if (typeof input.university !== "string") {
    addError(errors, "university", "University or college name is required.");
  } else {
    university = normalizeText(input.university);
    if (university.length < FIELD_LIMITS.universityMin) {
      addError(errors, "university", `University must be at least ${FIELD_LIMITS.universityMin} characters.`);
    } else if (university.length > FIELD_LIMITS.universityMax) {
      addError(errors, "university", `University must be at most ${FIELD_LIMITS.universityMax} characters.`);
    }
  }

  // graduationYear (required integer within bounded window)
  let graduationYear = NaN;
  if (typeof input.graduationYear !== "number" || !Number.isInteger(input.graduationYear)) {
    addError(errors, "graduationYear", "Graduation year must be a whole number.");
  } else {
    graduationYear = input.graduationYear;
    if (graduationYear < yearBounds.min || graduationYear > yearBounds.max) {
      addError(
        errors,
        "graduationYear",
        `Graduation year must be between ${yearBounds.min} and ${yearBounds.max}.`,
      );
    }
  }

  // track (required enum allowlist)
  let track: InternshipTrack = "backend";
  if (typeof input.track !== "string") {
    addError(errors, "track", "Please select an internship track.");
  } else {
    const normalizedTrack = input.track.trim().toLowerCase();
    if (!isAllowedTrack(normalizedTrack)) {
      addError(errors, "track", `Track must be one of: ${ALLOWED_TRACKS.join(", ")}.`);
    } else {
      track = normalizedTrack;
    }
  }

  // portfolioUrl (required http/https URL)
  let portfolioUrl = "";
  if (typeof input.portfolioUrl !== "string") {
    addError(errors, "portfolioUrl", "Portfolio URL is required.");
  } else {
    portfolioUrl = input.portfolioUrl.trim();
    if (portfolioUrl.length === 0) {
      addError(errors, "portfolioUrl", "Portfolio URL is required.");
    } else if (portfolioUrl.length > FIELD_LIMITS.portfolioUrlMax) {
      addError(errors, "portfolioUrl", `Portfolio URL must be at most ${FIELD_LIMITS.portfolioUrlMax} characters.`);
    } else {
      try {
        const parsed = new URL(portfolioUrl);
        if (!ALLOWED_URL_PROTOCOLS.has(parsed.protocol)) {
          addError(errors, "portfolioUrl", "Portfolio URL must start with http:// or https://.");
        }
      } catch {
        addError(errors, "portfolioUrl", "Enter a valid portfolio URL.");
      }
    }
  }

  // message (optional)
  let message: string | undefined;
  if (input.message !== undefined && input.message !== null) {
    if (typeof input.message !== "string") {
      addError(errors, "message", "Message must be text.");
    } else {
      const normalizedMessage = input.message.trim();
      if (normalizedMessage.length > FIELD_LIMITS.messageMax) {
        addError(errors, "message", `Message must be at most ${FIELD_LIMITS.messageMax} characters.`);
      } else if (normalizedMessage.length > 0) {
        message = normalizedMessage;
      }
    }
  }

  // agreedToTerms (explicit boolean true required)
  if (input.agreedToTerms !== true) {
    addError(errors, "agreedToTerms", "You must agree to the privacy terms before submitting.");
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      fullName,
      email,
      university,
      graduationYear,
      track,
      portfolioUrl,
      ...(message !== undefined ? { message } : {}),
      agreedToTerms: true,
    },
  };
}
