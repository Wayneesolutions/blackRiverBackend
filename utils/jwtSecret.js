/**
 * The one place that reads the JWT signing secret.
 *
 * Read at call time (not at import time) so it works no matter which module loads
 * dotenv first, and never falls back to a default: a guessable default secret would
 * let anyone sign their own admin or superadmin token.
 */
export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set");
  }
  return secret;
};
