import { createContext, useContext, useState, useEffect } from "react";
import {
  createNote,
  getNotes,
  getNoteById,
  deleteNote,
} from "../../services/noteService";

const NoteContext = createContext();

export const useNoteContext = () => useContext(NoteContext);

const NoteProvider = ({ children }) => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));

  // 🔥 Listen to storage changes (token set after login)
  useEffect(() => {
    const handleStorageChange = () => {
      setToken(localStorage.getItem("token"));
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // 🔥 Fetch notes whenever token changes
  useEffect(() => {
    if (token) {
      fetchNotes(token);
    } else {
      setNotes([]); // clear notes when logged out
    }
  }, [token]);

  const fetchNotes = async (authToken) => {
    try {
      setLoading(true);
      const data = await getNotes(authToken);
      setNotes(data || []);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to fetch notes");
    } finally {
      setLoading(false);
    }
  };

  const addNote = async (formData) => {
    try {
      setLoading(true);
      const newNote = await createNote(formData, token);
      setNotes((prev) => [...prev, newNote]);
      return newNote;
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to add note");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const removeNote = async (id) => {
    try {
      setLoading(true);
      await deleteNote(id, token);
      setNotes((prev) => prev.filter((note) => note._id !== id));
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to delete note");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const fetchNoteById = async (id) => {
    try {
      setLoading(true);
      const note = await getNoteById(id, token);
      return note;
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to fetch note");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return (
    <NoteContext.Provider
      value={{
        notes,
        loading,
        error,
        addNote,
        removeNote,
        fetchNotes,
        fetchNoteById,
      }}
    >
      {children}
    </NoteContext.Provider>
  );
};

export default NoteProvider;
