
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from "react-native";

import { useFonts } from "expo-font";
import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
  DMSans_800ExtraBold,
} from "@expo-google-fonts/dm-sans";

// ENDEREÇO DA API
const API_URL =
  "https://upgraded-space-guide-x5jv7wxp9r94cp9jq-3000.app.github.dev";

const STATUS_OPTIONS = ["Quero ler", "Lendo", "Concluído"];

export default function App() {
  const [fontsLoaded] = useFonts({
    Regular: DMSans_400Regular,
    Medium: DMSans_500Medium,
    SemiBold: DMSans_600SemiBold,
    Bold: DMSans_700Bold,
    ExtraBold: DMSans_800ExtraBold,
  });

  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showStatusOptions, setShowStatusOptions] = useState(false);

  const [newBook, setNewBook] = useState({
    title: "",
    author: "",
    genre: "",
    publisher: "",
    status: "Quero ler",
  });

  // BUSCAR LIVROS NA API
  async function loadBooks() {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/books`);

      if (!response.ok) {
        throw new Error("Erro ao buscar livros.");
      }

      const data = await response.json();
      setBooks(data);
    } catch (error) {
      console.error("Erro ao carregar livros:", error);
      Alert.alert(
        "Erro",
        "Não foi possível carregar os livros. Verifique a conexão com a API."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBooks();
  }, []);

  // ATUALIZAR CAMPOS DO FORMULÁRIO
  function updateField(field, value) {
    setNewBook((current) => ({
      ...current,
      [field]: value,
    }));
  }

  // ABRIR FORMULÁRIO
  function openForm() {
    setNewBook({
      title: "",
      author: "",
      genre: "",
      publisher: "",
      status: "Quero ler",
    });

    setShowForm(true);
  }

  // CADASTRAR LIVRO
  async function addBook() {
    if (
      !newBook.title.trim() ||
      !newBook.author.trim() ||
      !newBook.genre.trim() ||
      !newBook.publisher.trim()
    ) {
      Alert.alert("Atenção", "Preencha todos os campos.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(`${API_URL}/books`, {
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
      setShowForm(false);

      setNewBook({
        title: "",
        author: "",
        genre: "",
        publisher: "",
        status: "Quero ler",
      });

      Alert.alert("Sucesso", "Livro cadastrado!");
    } catch (error) {
      console.error("Erro ao cadastrar:", error);
      Alert.alert("Erro", "Não foi possível cadastrar o livro.");
    } finally {
      setSaving(false);
    }
  }

  // EXCLUIR LIVRO
  async function deleteBook(id) {
    Alert.alert(
      "Excluir livro",
      "Tem certeza de que deseja excluir este livro?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              const response = await fetch(`${API_URL}/books/${id}`, {
                method: "DELETE",
              });

              if (!response.ok) {
                throw new Error("Erro ao excluir livro.");
              }

              setBooks((currentBooks) =>
                currentBooks.filter((book) => book._id !== id)
              );
            } catch (error) {
              console.error("Erro ao excluir:", error);
              Alert.alert("Erro", "Não foi possível excluir o livro.");
            }
          },
        },
      ]
    );
  }

  // PESQUISA
  const filteredBooks = books.filter((book) =>
    `${book.title} ${book.author}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // ESTATÍSTICAS
  const reading = books.filter(
    (book) => book.status === "Lendo"
  ).length;

  const finished = books.filter(
    (book) => book.status === "Concluído"
  ).length;

  function getStatusStyle(status) {
    if (status === "Lendo") return styles.reading;
    if (status === "Concluído") return styles.finished;
    return styles.want;
  }

  if (!fontsLoaded) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#8061b2" />
      </View>
    );
  }

  return (
    <View style={styles.app}>
      <StatusBar
        backgroundColor="#f8f7fc"
        barStyle="dark-content"
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.mainContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* CABEÇALHO */}
        <View style={styles.topbar}>
          <View style={styles.headerText}>
            <Text style={styles.title}>
              Bem-vindo ao BookTrack!
            </Text>

            <Text style={styles.subtitle}>
              Organize suas leituras e acompanhe sua jornada.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.addButton}
            onPress={openForm}
            activeOpacity={0.8}
          >
            <Text style={styles.addButtonText}>
              + Adicionar livro
            </Text>
          </TouchableOpacity>
        </View>

        {/* ESTATÍSTICAS */}
        <View style={styles.stats}>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Text style={styles.statEmoji}>📚</Text>
            </View>

            <Text style={styles.statLabel}>Total de livros</Text>
            <Text style={styles.statNumber}>{books.length}</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Text style={styles.statEmoji}>📖</Text>
            </View>

            <Text style={styles.statLabel}>Lendo atualmente</Text>
            <Text style={styles.statNumber}>{reading}</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Text style={styles.statEmoji}>✓</Text>
            </View>

            <Text style={styles.statLabel}>Livros concluídos</Text>
            <Text style={styles.statNumber}>{finished}</Text>
          </View>
        </View>

        {/* BIBLIOTECA */}
        <View style={styles.library}>
          <View style={styles.libraryHeader}>
            <Text style={styles.sectionTitle}>Seus livros</Text>

            <Text style={styles.sectionSubtitle}>
              Todos os livros da sua coleção.
            </Text>
          </View>

          <TextInput
            style={styles.searchInput}
            placeholder="Buscar livro ou autor..."
            placeholderTextColor="#aaa4b3"
            value={search}
            onChangeText={setSearch}
          />

          {/* LISTA DE LIVROS */}
          {loading ? (
            <ActivityIndicator
              size="large"
              color="#8061b2"
              style={styles.loader}
            />
          ) : (
            <View style={styles.bookList}>
              {filteredBooks.map((book) => (
                <View style={styles.bookCard} key={book._id}>
                  <View style={styles.bookCover}>
                    <Text style={styles.bookEmoji}>📖</Text>
                  </View>

                  <View style={styles.bookInfo}>
                    <View
                      style={[
                        styles.status,
                        getStatusStyle(book.status),
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          book.status === "Lendo"
  ? styles.readingText
  : book.status === "Concluído"
    ? styles.finishedText
    : styles.wantText
                        ]}
                      >
                        {book.status}
                      </Text>
                    </View>

                    <Text style={styles.bookTitle}>
                      {book.title}
                    </Text>

                    <Text style={styles.bookAuthor}>
                      {book.author}
                    </Text>

                    <Text style={styles.bookDetails}>
                      {book.genre} · {book.publisher || "Editora não informada"}
                    </Text>

                    <TouchableOpacity
                      style={styles.deleteButton}
                      onPress={() => deleteBook(book._id)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.deleteButtonText}>
                        Excluir livro
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}

              {filteredBooks.length === 0 && (
                <Text style={styles.emptyText}>
                  Nenhum livro encontrado.
                </Text>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* MODAL DE CADASTRO */}
      <Modal
        visible={showForm}
        transparent
        animationType="fade"
        onRequestClose={() => setShowForm(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.formContainer}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.formTitle}>
                Adicionar livro
              </Text>

              <TextInput
                style={styles.formInput}
                placeholder="Título do livro"
                placeholderTextColor="#aaa4b3"
                value={newBook.title}
                onChangeText={(value) =>
                  updateField("title", value)
                }
              />

              <TextInput
                style={styles.formInput}
                placeholder="Nome do autor"
                placeholderTextColor="#aaa4b3"
                value={newBook.author}
                onChangeText={(value) =>
                  updateField("author", value)
                }
              />

              <TextInput
                style={styles.formInput}
                placeholder="Gênero"
                placeholderTextColor="#aaa4b3"
                value={newBook.genre}
                onChangeText={(value) =>
                  updateField("genre", value)
                }
              />

              <TextInput
                style={styles.formInput}
                placeholder="Nome da editora"
                placeholderTextColor="#aaa4b3"
                value={newBook.publisher}
                onChangeText={(value) =>
                  updateField("publisher", value)
                }
              />

              {/* SELEÇÃO DE STATUS */}
              <TouchableOpacity
                style={styles.statusSelect}
                onPress={() =>
                  setShowStatusOptions(!showStatusOptions)
                }
              >
                <Text style={styles.statusSelectText}>
                  {newBook.status}
                </Text>

                <Text style={styles.arrow}>⌄</Text>
              </TouchableOpacity>

              {showStatusOptions && (
                <View style={styles.statusOptions}>
                  {STATUS_OPTIONS.map((status) => (
                    <TouchableOpacity
                      key={status}
                      style={styles.statusOption}
                      onPress={() => {
                        updateField("status", status);
                        setShowStatusOptions(false);
                      }}
                    >
                      <Text style={styles.statusOptionText}>
                        {status}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <TouchableOpacity
                style={[
                  styles.addButton,
                  styles.saveButton,
                  saving && styles.disabledButton,
                ]}
                onPress={addBook}
                disabled={saving}
              >
                <Text style={styles.addButtonText}>
                  {saving ? "Salvando..." : "Salvar livro"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowForm(false);
                  setShowStatusOptions(false);
                }}
              >
                <Text style={styles.cancelButtonText}>
                  Cancelar
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

// ESTILOS DO BOOKTRACK
const styles = StyleSheet.create({
  app: {
    flex: 1,
    backgroundColor: "#f8f7fc",
  },

  loadingScreen: {
    flex: 1,
    backgroundColor: "#f8f7fc",
    alignItems: "center",
    justifyContent: "center",
  },

  scroll: {
    flex: 1,
  },

  mainContent: {
    paddingHorizontal: 18,
    paddingTop: 25,
    paddingBottom: 40,
  },

  // CABEÇALHO
  topbar: {
    paddingBottom: 25,
    marginBottom: 28,
    borderBottomWidth: 1,
    borderBottomColor: "#ebe7f2",
  },

  headerText: {
    marginBottom: 20,
  },

  title: {
    fontFamily: "ExtraBold",
    fontSize: 27,
    color: "#30283e",
    marginBottom: 7,
  },

  subtitle: {
    fontFamily: "Regular",
    fontSize: 14,
    color: "#9691a1",
    lineHeight: 21,
  },

  addButton: {
    backgroundColor: "#8061b2",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#8061b2",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },

  addButtonText: {
    color: "#ffffff",
    fontFamily: "Bold",
    fontSize: 14,
  },

  // ESTATÍSTICAS
  stats: {
    gap: 14,
    marginBottom: 38,
  },

  statCard: {
    backgroundColor: "#ffffff",
    padding: 20,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#eeeaf4",
    shadowColor: "#29243c",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },

  statIcon: {
    width: 45,
    height: 45,
    backgroundColor: "#f1eafb",
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  statEmoji: {
    fontSize: 22,
    color: "#604a80",
  },

  statLabel: {
    color: "#9691a1",
    fontFamily: "Regular",
    fontSize: 13,
    marginTop: 15,
    marginBottom: 5,
  },

  statNumber: {
    fontFamily: "ExtraBold",
    fontSize: 32,
    color: "#30283e",
  },

  // BIBLIOTECA
  library: {
    width: "100%",
  },

  libraryHeader: {
    marginBottom: 20,
  },

  sectionTitle: {
    fontFamily: "Bold",
    fontSize: 22,
    color: "#30283e",
    marginBottom: 6,
  },

  sectionSubtitle: {
    fontFamily: "Regular",
    fontSize: 14,
    color: "#9691a1",
  },

  searchInput: {
    width: "100%",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e9e4f0",
    borderRadius: 11,
    paddingVertical: 13,
    paddingHorizontal: 16,
    fontFamily: "Regular",
    fontSize: 14,
    color: "#292638",
    marginBottom: 22,
  },

  bookList: {
    gap: 18,
  },

  // CARDS DOS LIVROS
  bookCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#eeeaf4",
    borderRadius: 17,
    overflow: "hidden",
    shadowColor: "#29243c",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 9,
    elevation: 2,
  },

  bookCover: {
    height: 160,
    backgroundColor: "#e7dcf5",
    alignItems: "center",
    justifyContent: "center",
  },

  bookEmoji: {
    fontSize: 48,
    color: "#604a80",
  },

  bookInfo: {
    padding: 22,
  },

  status: {
    alignSelf: "flex-start",
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: 20,
  },

  statusText: {
    fontFamily: "Bold",
    fontSize: 11,
  },

 reading: {
  backgroundColor: "#eee7fc",
},

finished: {
  backgroundColor: "#e2f4e9",
},

want: {
  backgroundColor: "#fff1df",
},

readingText: {
  color: "#7955ae",
},

finishedText: {
  color: "#398052",
},

wantText: {
  color: "#ad7736",
},
  bookTitle: {
    fontFamily: "Bold",
    fontSize: 17,
    color: "#30283e",
    marginTop: 14,
    marginBottom: 6,
  },

  bookAuthor: {
    fontFamily: "Regular",
    color: "#898594",
    fontSize: 13,
    marginBottom: 13,
  },

  bookDetails: {
    fontFamily: "Regular",
    color: "#9691a1",
    fontSize: 12,
  },

  deleteButton: {
    alignSelf: "flex-start",
    backgroundColor: "#fff1f2",
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: 8,
    marginTop: 20,
  },

  deleteButtonText: {
    fontFamily: "Bold",
    fontSize: 12,
    color: "#b75c65",
  },

  emptyText: {
    fontFamily: "Regular",
    color: "#9691a1",
    fontSize: 14,
    textAlign: "center",
    marginTop: 25,
  },

  loader: {
    marginTop: 30,
    marginBottom: 30,
  },

  // FORMULÁRIO
  modalOverlay: {
    flex: 1,
    backgroundColor: "#211c2c99",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  formContainer: {
    backgroundColor: "#ffffff",
    width: "100%",
    maxWidth: 440,
    maxHeight: "90%",
    padding: 24,
    borderRadius: 20,
    shadowColor: "#211c2c",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },

  formTitle: {
    fontFamily: "Bold",
    color: "#30283e",
    fontSize: 23,
    marginBottom: 20,
  },

  formInput: {
    width: "100%",
    padding: 14,
    borderWidth: 1,
    borderColor: "#e8e4ed",
    borderRadius: 10,
    backgroundColor: "#ffffff",
    color: "#292638",
    fontFamily: "Regular",
    fontSize: 14,
    marginBottom: 14,
  },

  statusSelect: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
    borderWidth: 1,
    borderColor: "#e8e4ed",
    borderRadius: 10,
    marginBottom: 14,
  },

  statusSelectText: {
    fontFamily: "Regular",
    fontSize: 14,
    color: "#292638",
  },

  arrow: {
    color: "#8061b2",
    fontSize: 20,
  },

  statusOptions: {
    borderWidth: 1,
    borderColor: "#e8e4ed",
    borderRadius: 10,
    marginBottom: 14,
    overflow: "hidden",
  },

  statusOption: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#eeeaf4",
  },

  statusOptionText: {
    fontFamily: "Regular",
    color: "#292638",
    fontSize: 14,
  },

  saveButton: {
    marginTop: 8,
  },

  disabledButton: {
    opacity: 0.6,
  },

  cancelButton: {
    alignItems: "center",
    padding: 12,
    marginTop: 5,
  },

  cancelButtonText: {
    fontFamily: "SemiBold",
    color: "#898594",
    fontSize: 14,
  },
});
