const app = require("./app");
const connectDB = require("./db/connect");
const { env } = require("./config/env");

connectDB(env.MONGODB_URI).then(() =>
  app.listen(env.PORT, () => {
    console.log(`API running on http://localhost:${env.PORT}/api`);
  }),
);
