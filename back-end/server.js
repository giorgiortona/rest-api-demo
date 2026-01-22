require("dotenv").config();
const app = require("./app");
const db = require("./models"); // Use Sequelize models

const PORT = process.env.PORT || 9876;

// Make sure the basics data exists before starting the server
async function initializeDatabase() {
  try {
      await db.sequelize.sync(); // do not auto-alter constraints at startup
      console.log("✅ Database tables synchronized");

    // ensure that default provider exists
      const [provider] = await db.Provider.findOrCreate({
          where: { providerName: 'bestPowerGR' },   // ✅ usa il campo UNIQUE
          defaults: { providerName: 'bestPowerGR' }
      });

      // 3. Ensure default User (Moderator) exists
    const [user] = await db.User.findOrCreate({
      where: { userId: 1 },
      defaults: {
        username: 'admin',
        passwordHash: 'admin_pass',
          fullName: 'Admin',
        email: 'admin@evcharge.gr',
        role: 'admin'
      }
    });
    console.log("✅ Essential records (User/Provider) verified");
  } catch (err) {
    console.error("❌ Database initialization failed:", err.message);
    if (err.errors) console.error(err.errors.map(e => e.message));
}

}

(async () => {
  try {
    await db.sequelize.authenticate();
    console.log("✅ MySQL connected via Sequelize");

    await initializeDatabase();
    
    app.listen(PORT, () => {
      console.log(`✅ Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ DB connection failed:", err.message);
    process.exit(1); // Exit process with failure
  }
})();