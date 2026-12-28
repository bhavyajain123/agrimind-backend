import cors from "cors";
import env from "./environment.js";

const allowedOrigins = [
  env.CLIENT_URL.replace(/\/+$/, ""),
  "https://agrimind-frontend-alpha.vercel.app",
  "http://localhost:5173",
].filter(Boolean);

// Every Vercel deployment gets its own URL; accept all of this account's.
const vercelDeployment =
  /^https:\/\/[a-z0-9-]+-bhavy1907-7852s-projects\.vercel\.app$/;

const corsOptions = {
  origin: (origin, callback) => {
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      vercelDeployment.test(origin)
    ) {
      return callback(null, true);
    }

    return callback(new Error(`Origin not allowed by CORS: ${origin}`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

const corsMiddleware = cors(corsOptions);

export default corsMiddleware;
