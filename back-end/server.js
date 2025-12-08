// server.js
const app = require('./app');

const PORT = 9876;

app.listen(PORT, () => {
    console.log(`Server in ascolto sulla porta ${PORT}`);
});
