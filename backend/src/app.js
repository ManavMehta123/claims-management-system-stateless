const express = require("express");
const cors = require("cors");
const { useDb } = require("./repositories");
const errorHandler = require("./middleware/errorHandler");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", mode: useDb ? "stateful (MongoDB)" : "stateless (in-memory)" });
});

app.use("/api/policyholders", require("./routes/policyholderRoutes"));
app.use("/api/policies", require("./routes/policyRoutes"));
app.use("/api/claims", require("./routes/claimRoutes"));

app.use((_req, res) => res.status(404).json({ error: "NotFound", message: "Route not found." }));
app.use(errorHandler);

module.exports = app;
