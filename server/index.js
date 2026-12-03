import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, ".env") });

import express from "express";
import cors from "cors";
import { clerkMiddleware } from "@clerk/express";
import { connectDB } from "./config/db.js";
import { requireClerkAuth, requireDbUser } from "./middleware/auth.middleware.js";
import { errorHandler } from "./middleware/error.middleware.js";
import userRoutes from "./modules/user/user.routes.js";
import projectRoutes from "./modules/project/project.routes.js";
import joinRequestRoutes from "./modules/joinRequest/joinRequest.routes.js";
import devRoutes from "./modules/dev/dev.routes.js";

const app = express();
const PORT = process.env.PORT || 5000;

const isDummySecret =
  !process.env.CLERK_SECRET_KEY ||
  process.env.CLERK_SECRET_KEY === "sk_test_replace_me" ||
  process.env.CLERK_SECRET_KEY.includes("replace_me");

if (isDummySecret) {
  console.warn(
    "⚠️  CLERK_SECRET_KEY is missing or dummy — running with JWT-decode fallback (dev mode)"
  );
}

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  process.env.CLIENT_ORIGIN,
]
  .filter(Boolean)
  .map((o) => o.trim().replace(/\/+$/, ""));

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const clean = origin.trim().replace(/\/+$/, "");
      if (
        allowedOrigins.includes(clean) ||
        clean.endsWith(".onrender.com") ||
        clean.endsWith(".vercel.app") ||
        clean.includes("localhost")
      ) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(express.json());
app.get("/api/health", (_req, res) => {
  res.status(200).json({ ok: true });
});

// Development routes for testing & seeding (accessible without Clerk auth)
app.use("/api/dev", devRoutes);

// Middleware chain for protected routes
const authChain = [requireClerkAuth, requireDbUser];

app.use("/api/users", ...authChain, userRoutes);
app.use("/api/projects", ...authChain, projectRoutes);
app.use("/api/join-requests", ...authChain, joinRequestRoutes);

app.use(errorHandler);

connectDB(process.env.MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
  });
