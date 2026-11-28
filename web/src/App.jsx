
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [newBook, setNewBook] = useState({
    title: "",
    author: "",
    genre: "",
    publisher: "",
    status: "Quero ler",
  });

  useEffect(() => {
    async function loadBooks() {
      try {
        const response = await fetch("/books");

        if (!response.ok) {
          throw new Error("Erro ao buscar livros.");
        }

        const data = await response.json();
        setBooks(data);

      } catch (error) {
        console.error("Erro ao carregar livros:", error);
      }
    }

    loadBooks();
  }, []);

  async function addBook(event) {
    event.preventDefault();

    try {
      const response = await fetch("/books", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newBook),
      });

      if (!response.ok) {
        throw new Error("Erro ao cadastrar livro.");
      }

      const savedBook = await response.json();

      setBooks((currentBooks) => [...currentBooks, savedBook]);

      setNewBook({
        title: "",
        author: "",
        genre: "",
        publisher: "",
        status: "Quero ler",
      });

      setShowForm(false);

    } catch (error) {
      alert("Não foi possível cadastrar o livro.");
      console.error(error);
    }
  }

  async function deleteBook(id) {
    try {
      const response = await fetch(`/books/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Erro ao excluir livro.");
      }

      setBooks((currentBooks) =>
        currentBooks.filter((book) => book._id !== id)
      );

    } catch (error) {
      alert("Não foi possível excluir o livro.");
      console.error(error);
    }
  }

  const filteredBooks = books.filter((book) =>
    `${book.title} ${book.author}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const reading = books.filter(
    (book) => book.status === "Lendo"
  ).length;

  const finished = books.filter(
    (book) => book.status === "Concluído"
  ).length;

  return (
    <div className="app">
      <main className="main-content">
        <header className="topbar">
         <div>
  <h1>Bem-vindo ao BookTrack!</h1>
  <p>Organize suas leituras e acompanhe sua jornada.</p>
</div>

          <button
            className="add-button"
            onClick={() => setShowForm(true)}
          >
            + Adicionar livro
          </button>
        </header>

        <section className="stats">
          <div className="stat-card">
            <span>📚</span>
            <p>Total de livros</p>
            <h2>{books.length}</h2>
          </div>

          <div className="stat-card">
            <span>📖</span>
            <p>Lendo atualmente</p>
            <h2>{reading}</h2>
          </div>

          <div className="stat-card">
            <span>✓</span>
            <p>Livros concluídos</p>
            <h2>{finished}</h2>
          </div>
        </section>

        <section className="library">
          <div className="library-header">
            <div>
              <h2>Seus livros</h2>
              <p>Todos os livros da sua coleção.</p>
            </div>

            <input
              type="text"
              placeholder="Buscar livro ou autor..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="book-grid">
            {filteredBooks.map((book) => (
              <article className="book-card" key={book._id}>
               

                <div className="book-info">
                  <span
                    className={`status ${
                      book.status === "Lendo"
                        ? "reading"
                        : book.status === "Concluído"
                        ? "finished"
                        : "want"
                    }`}
                  >
                    {book.status}
                  </span>

                  <h3>{book.title}</h3>
                  <p>{book.author}</p>

                  <small>
                    {book.genre} · {book.publisher || "Editora não informada"}
                  </small>

                  <button
                    className="delete-button"
                    onClick={() => deleteBook(book._id)}
                  >
                    Excluir livro
                  </button>
                </div>
              </article>
            ))}

            {filteredBooks.length === 0 && (
              <p>Nenhum livro encontrado.</p>
            )}
          </div>
        </section>

        {showForm && (
          <div className="modal-overlay">
            <form className="book-form" onSubmit={addBook}>
              <h2>Adicionar livro</h2>

              <input
                placeholder="Título do livro"
                required
                value={newBook.title}
                onChange={(e) =>
                  setNewBook({ ...newBook, title: e.target.value })
                }
              />

              <input
                placeholder="Nome do autor"
                required
                value={newBook.author}
                onChange={(e) =>
                  setNewBook({ ...newBook, author: e.target.value })
                }
              />

              <input
                placeholder="Gênero"
                required
                value={newBook.genre}
                onChange={(e) =>
                  setNewBook({ ...newBook, genre: e.target.value })
                }
              />

              <input
                placeholder="Nome da editora"
                required
                value={newBook.publisher}
                onChange={(e) =>
                  setNewBook({ ...newBook, publisher: e.target.value })
                }
              />

              <select
                value={newBook.status}
                onChange={(e) =>
                  setNewBook({ ...newBook, status: e.target.value })
                }
                required
                className={!newBook.status ? "placeholder-select" : ""}
              >
                <option value="" disabled>
                  Status de leitura
                </option>
                <option value="Quero ler">Quero ler</option>
                <option value="Lendo">Lendo</option>
                <option value="Concluído">Concluído</option>
              </select>

              <button className="add-button" type="submit">
                Salvar livro
              </button>

              <button
                className="cancel-button"
                type="button"
                onClick={() => setShowForm(false)}
              >
                Cancelar
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
