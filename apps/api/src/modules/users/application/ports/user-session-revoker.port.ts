/**
 * Cross-module port so users can revoke auth sessions without importing auth
 * infrastructure. Implemented in the auth module.
 */
export interface UserSessionRevokerPort {
  revokeAllForUser(userId: string): Promise<void>;
}
