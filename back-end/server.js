require("dotenv").config();
const app = require("./app");
const db = require("./models"); // Use Sequelize models

const PORT = process.env.PORT || 9876;

(async () => {
  try {
    await db.sequelize.authenticate();
    console.log("✅ MySQL connected via Sequelize");
    app.listen(PORT, () => {
      console.log(`✅ Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ DB connection failed:", err.message);
    process.exit(1); // Exit process with failure
  }
})();