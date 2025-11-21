import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "please-set-a-secret";
const ADMIN_USER = process.env.ADMIN_USER || "admin";
const ADMIN_PASS = process.env.ADMIN_PASS || "password";

export const AuthController = {
  async login(req, res) {
    try {
      const { username, password } = req.body || {};
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password required" });
      }

      // Very small demo auth: compare to environment-provided credentials.
      if (username !== ADMIN_USER || password !== ADMIN_PASS) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const payload = { username };
      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "12h" });

      return res.json({ token, user: payload });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },
};
