
require('dotenv').config();

const express = require('express');
const connectDatabase = require('./config/database');
const bookRoutes = require('./routes/bookRoutes');

const app = express();

app.use(express.json());
app.use('/books', bookRoutes);

const PORT = 3000;

app.get('/', (req, res) => {
    res.json({
        message: 'Bem-vindo à API do BookTrack!'
    });
});

connectDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`Servidor rodando na porta ${PORT}`);
    });
});
