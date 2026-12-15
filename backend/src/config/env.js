require("dotenv").config();

for (const key of ["MONGODB_URI", "JWT_SECRET"]) {
  if (!process.env[key]) throw new Error(`Missing environment variable: ${key}`);
}

const env = {
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || "development",
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
};

module.exports = { env };
