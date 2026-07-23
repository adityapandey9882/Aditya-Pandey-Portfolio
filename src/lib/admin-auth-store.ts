// ============================================================
// In-Memory Approval Request Store for Phone-based Admin Auth
// Tracks pending login requests and their approval status.
// ============================================================

export interface ApprovalRequest {
  id: string;
  createdAt: number;
  expiresAt: number;
  status: "PENDING" | "APPROVED" | "REJECTED" | "EXPIRED";
  userAgent?: string;
  ip?: string;
}

// Global object in Node runtime to persist requests across API calls during dev/prod
const globalForAuth = globalThis as unknown as {
  adminAuthRequests?: Map<string, ApprovalRequest>;
};

export const authRequests =
  globalForAuth.adminAuthRequests || new Map<string, ApprovalRequest>();

if (process.env.NODE_ENV !== "production") {
  globalForAuth.adminAuthRequests = authRequests;
}

/**
 * Create a new pending approval request (valid for 5 minutes)
 */
export function createApprovalRequest(userAgent?: string, ip?: string): ApprovalRequest {
  const id = Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
  const now = Date.now();
  const expiresAt = now + 5 * 60 * 1000; // 5 minutes validity

  const request: ApprovalRequest = {
    id,
    createdAt: now,
    expiresAt,
    status: "PENDING",
    userAgent,
    ip,
  };

  authRequests.set(id, request);
  cleanExpiredRequests();
  return request;
}

/**
 * Check request status
 */
export function getApprovalRequest(id: string): ApprovalRequest | null {
  const req = authRequests.get(id);
  if (!req) return null;

  if (Date.now() > req.expiresAt && req.status === "PENDING") {
    req.status = "EXPIRED";
  }

  return req;
}

/**
 * Approve or reject request from phone
 */
export function setApprovalStatus(id: string, approved: boolean): boolean {
  const req = getApprovalRequest(id);
  if (!req || req.status !== "PENDING") return false;

  req.status = approved ? "APPROVED" : "REJECTED";
  authRequests.set(id, req);
  return true;
}

/**
 * Cleanup old expired requests
 */
function cleanExpiredRequests() {
  const now = Date.now();
  for (const [id, req] of authRequests.entries()) {
    if (now > req.expiresAt) {
      authRequests.delete(id);
    }
  }
}
