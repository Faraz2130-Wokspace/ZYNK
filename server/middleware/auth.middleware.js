if (!process.env.JWT_SECRET) {
  console.error("FATAL: JWT_SECRET is not defined in environment variables");
  process.exit(1);
}

const crypto = require("crypto");

function base64UrlDecodeToBuffer(str) {
  const normalized = str.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  return Buffer.from(padded, "base64");
}

function verifyJwtHS256(token, secret) {
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  const signingInput = `${encodedHeader}.${encodedPayload}`;

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(signingInput)
    .digest();

  const actualSig = base64UrlDecodeToBuffer(encodedSignature);
  if (actualSig.length !== expectedSig.length) return null;
  if (!crypto.timingSafeEqual(actualSig, expectedSig)) return null;

  const payloadJson = base64UrlDecodeToBuffer(encodedPayload).toString("utf8");
  const payload = JSON.parse(payloadJson);

  const now = Math.floor(Date.now() / 1000);
  if (payload.exp && now >= payload.exp) return null;

  return payload;
}

function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization || req.headers.Authorization;
    const token = typeof authHeader === "string" && authHeader.startsWith("Bearer ")
      ? authHeader.slice("Bearer ".length)
      : null;

    if (!token) return res.status(401).json({ message: "Unauthorized" });
    if (!process.env.JWT_SECRET) return res.status(500).json({ message: "JWT_SECRET is not set" });

    const payload = verifyJwtHS256(token, process.env.JWT_SECRET);
    if (!payload?.id) return res.status(401).json({ message: "Unauthorized" });

    req.user = { id: payload.id };
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized" });
  }
}

module.exports = { verifyToken };

