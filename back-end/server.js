const app = require('./app');
const db = require('./models');

const PORT = 9876;

(async () => {
    try {
        await db.sequelize.authenticate();
        console.log('✅ Connessione al DB riuscita');

        console.log('SEQUELIZE MODELS:', Object.keys(db.sequelize.models));
        console.log('USER ATTRS:', Object.keys(db.User.rawAttributes));

        await db.sequelize.sync({ alter: true });

        app.listen(PORT, () => console.log(`Server in ascolto sulla porta ${PORT}`));
    } catch (err) {
        console.error('❌ Errore:', err.message);
    }
})();
