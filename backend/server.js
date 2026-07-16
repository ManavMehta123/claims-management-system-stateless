require("dotenv").config();
const app = require("./src/app");

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Claims Management API listening on port ${PORT} [STATELESS/in-memory]`);
});
