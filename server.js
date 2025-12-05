require('dotenv').config();
const express = require('express');

const app = express();

const PORT = process.env.PORT || 9876;

app.listen(PORT, () =>
    console.log(`🚀 Server running on port ${PORT}!`)
);

app.get('/', (req, res) => {
    res.send({ message: "Hello World! from Express" });
});
