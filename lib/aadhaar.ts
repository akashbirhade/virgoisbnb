import crypto from "crypto";

// ─── Aadhaar Utilities ──────────────────────────────────
// UIDAI compliance: Never store raw Aadhaar. Only SHA-256 hash + last 4 digits.

/**
 * Hash an Aadhaar number using SHA-256 with a salt.
 * In production, integrate with DigiLocker API or UIDAI eKYC.
 */
export function hashAadhaar(aadhaarNumber: string): string {
  const salt = process.env.AADHAAR_HASH_SALT;
  if (!salt) throw new Error("AADHAAR_HASH_SALT environment variable is required");
  return crypto
    .createHash("sha256")
    .update(`${salt}:${aadhaarNumber}`)
    .digest("hex");
}

/**
 * Get last 4 digits of Aadhaar for display (XXXX-XXXX-1234)
 */
export function getAadhaarLastFour(aadhaarNumber: string): string {
  return aadhaarNumber.slice(-4);
}

/**
 * Validate Aadhaar using Verhoeff algorithm (UIDAI standard)
 */
export function validateAadhaarChecksum(aadhaar: string): boolean {
  if (!/^\d{12}$/.test(aadhaar)) return false;

  // Verhoeff tables
  const d = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
    [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
    [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
    [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
    [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
    [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
    [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
    [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
    [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
  ];

  const p = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
    [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
    [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
    [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
    [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
    [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
    [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
  ];

  let c = 0;
  const digits = aadhaar.split("").reverse().map(Number);
  for (let i = 0; i < digits.length; i++) {
    c = d[c][p[i % 8][digits[i]]];
  }
  return c === 0;
}

/**
 * Mask Aadhaar for display: XXXX-XXXX-1234
 */
export function maskAadhaar(aadhaarNumber: string): string {
  return `XXXX-XXXX-${aadhaarNumber.slice(-4)}`;
}

// ─── DigiLocker / eKYC Integration Stub ─────────────────
// In production, replace with actual UIDAI sandbox / DigiLocker OAuth flow

interface AadhaarVerifyResult {
  verified: boolean;
  name?: string;
  lastFour: string;
  hash: string;
  method: "digilocker" | "otp_ekyc" | "manual_upload";
  error?: string;
}

export async function verifyAadhaarViaDigiLocker(
  aadhaarNumber: string
): Promise<AadhaarVerifyResult> {
  // Validate checksum first
  if (!validateAadhaarChecksum(aadhaarNumber)) {
    return {
      verified: false,
      lastFour: getAadhaarLastFour(aadhaarNumber),
      hash: "",
      method: "digilocker",
      error: "Invalid Aadhaar number (checksum failed)",
    };
  }

  const hash = hashAadhaar(aadhaarNumber);
  const lastFour = getAadhaarLastFour(aadhaarNumber);

  // In production: call DigiLocker API
  // For now, return success for valid checksums
  // TODO: Replace with actual DigiLocker/UIDAI integration
  const DIGILOCKER_API_KEY = process.env.DIGILOCKER_API_KEY;
  if (!DIGILOCKER_API_KEY) {
    // Development mode: accept valid checksums
    return {
      verified: true,
      lastFour,
      hash,
      method: "otp_ekyc",
    };
  }

  // Production DigiLocker flow would go here
  return {
    verified: true,
    lastFour,
    hash,
    method: "digilocker",
  };
}
