
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

function createToken(secret) {
  const payload = Buffer.from(JSON.stringify({
    exp: Date.now() + 8 * 60 * 60 * 1000
  })).toString("base64url");

  const signature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  return `${payload}.${signature}`;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      success: false,
      message: "Method not allowed."
    });
  }

  const {
    LOGIN_EMAIL,
    LOGIN_PASSWORD_HASH,
    SESSION_SECRET
  } = process.env;

  if (!LOGIN_EMAIL || !LOGIN_PASSWORD_HASH || !SESSION_SECRET) {
    return res.status(500).json({
      success: false,
      message: "Login is not configured."
    });
  }

  const { email, password } = req.body || {};

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    email.length > 254 ||
    password.length > 200
  ) {
    return res.status(400).json({
      success: false,
      message: "Please check your login details."
    });
  }

  const emailCorrect =
    email.trim().toLowerCase() ===
    LOGIN_EMAIL.trim().toLowerCase();

  let passwordCorrect = false;

  try {
    passwordCorrect = await bcrypt.compare(
      password,
      LOGIN_PASSWORD_HASH
    );
  } catch (error) {
    passwordCorrect = false;
  }

  if (!emailCorrect || !passwordCorrect) {
    return res.status(401).json({
      success: false,
      message: "Incorrect email or password. Please try again."
    });
  }

  const token = createToken(SESSION_SECRET);

  res.setHeader(
    "Set-Cookie",
    `private_session=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`
  );

  return res.status(200).json({ success: true });
};
