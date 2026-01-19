require("dotenv").config();
const app = require("./app");
const db = require("./models"); // Use Sequelize models
const runSeed = require("./seed-assignment"); // Import the seed function

const PORT = process.env.PORT || 9876;

(async () => {
  try {
    await db.sequelize.authenticate();
    console.log("✅ MySQL connected via Sequelize");

    // We first make sure that the required users (admin and moderator) exist in the DB (thank to seed-assignment.js)
    await runSeed();

    // Then we start the server
    app.listen(PORT, () => {
      console.log(`✅ Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ DB connection failed:", err.message);
    process.exit(1); // Exit process with failure
  }
})();