import AuditLog from "../models/AuditLog.js";

/**
 * Records non-sensitive security/admin events. Never pass passwords or raw tokens.
 */
export const recordAudit = async ({
  actor = null,
  actorRole = "system",
  action,
  resourceType,
  resourceId = null,
  metadata = {},
  ip = null
}) => {
  try {
    await AuditLog.create({
      actor,
      actorRole,
      action,
      resourceType,
      resourceId: resourceId ? String(resourceId) : null,
      metadata,
      ip
    });
  } catch {
    // Audit logging failures should never break primary user operations
  }
};
