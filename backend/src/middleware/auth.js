import { Admin } from "../models/Admin.js";
import { sendError } from "../utils/apiResponse.js";
import { verifyAccessToken } from "../utils/jwt.js";

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) {
    return sendError(res, 401, "Authentication required.", "UNAUTHORIZED");
  }
  const token = header.slice("Bearer ".length).trim();
  try {
    const payload = verifyAccessToken(token);
    const admin = await Admin.findById(payload.sub);
    if (!admin || !admin.active) {
      return sendError(res, 401, "Account is inactive or not found.", "UNAUTHORIZED");
    }
    req.admin = admin;
    return next();
  } catch {
    return sendError(res, 401, "Invalid or expired access token.", "TOKEN_EXPIRED");
  }
}
