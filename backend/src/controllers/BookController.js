
const Book = require('../models/Book');

async function getBooks(req, res) {
    try {
        const books = await Book.find();
        res.json(books);
    } catch (error) {
        res.status(500).json({
            message: 'Erro ao buscar livros.'
        });
    }
}

async function createBook(req, res) {
    try {
        const newBook = await Book.create(req.body);
        res.status(201).json(newBook);
    } catch (error) {
        res.status(400).json({
            message: 'Erro ao cadastrar livro.',
            error: error.message
        });
    }
}

async function updateBook(req, res) {
    try {
        const updatedBook = await Book.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedBook) {
            return res.status(404).json({
                message: 'Livro não encontrado.'
            });
        }

        res.json(updatedBook);
    } catch (error) {
        res.status(400).json({
            message: 'Erro ao atualizar livro.'
        });
    }
}

async function deleteBook(req, res) {
    try {
        const deletedBook = await Book.findByIdAndDelete(req.params.id);

        if (!deletedBook) {
            return res.status(404).json({
                message: 'Livro não encontrado.'
            });
        }

        res.json({
            message: 'Livro excluído com sucesso!'
        });
    } catch (error) {
        res.status(400).json({
            message: 'Erro ao excluir livro.'
        });
    }
}

module.exports = {
    getBooks,
    createBook,
    updateBook,
    deleteBook
};
