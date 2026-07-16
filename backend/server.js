require("dotenv").config();
const app = require("./src/app");
const connectDB = require("./src/config/db");
const { useDb } = require("./src/repositories");

const PORT = process.env.PORT || 5000;

async function start() {
  if (useDb) {
    await connectDB();
  }
  app.listen(PORT, () => {
    console.log(
      `Claims Management API listening on port ${PORT} [${useDb ? "STATEFUL/MongoDB" : "STATELESS/in-memory"}]`
    );
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});
