const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },

    author: {
        type: String,
        required: true,
        trim: true
    },

    genre: {
        type: String,
        default: 'Não informado'
    },

    publisher: {
        type: String,
        default: 'Não informada'
    },

    status: {
        type: String,
        enum: ['Quero ler', 'Lendo', 'Concluído'],
        default: 'Quero ler'
    },

    cover: {
        type: String,
        default: ''
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Book = mongoose.model('Book', bookSchema);

module.exports = Book;
