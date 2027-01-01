import { createContext, useContext, useEffect, useState } from "react";
import { bookState, withBook } from "../../shared/books.js";

const LOCAL = "ipc2027.progress";
const LOCAL_BOOKS = "ipc2027.books";
const Store = createContext(null);
export const useStore = () => useContext(Store);

function load(key, empty) {
  try {
    return JSON.parse(localStorage.getItem(key)) || empty;
  } catch {
    return empty;
  }
}
const loadLocal = () => load(LOCAL, {});
const loadBooks = () => load(LOCAL_BOOKS, []);
function saveLocal(progress, key = LOCAL) {
  try {
    if (Object.keys(progress).length) localStorage.setItem(key, JSON.stringify(progress));
    else localStorage.removeItem(key);
  } catch {
    // Private browsing can block storage; the page still works until it's closed.
  }
}

export async function api(method, path, body) {
  let res;
  try {
    res = await fetch(`/api/${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body && JSON.stringify(body),
    });
  } catch {
    throw Object.assign(new Error("You seem to be offline. Check your connection and try again."), { status: 0 });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || "Something went wrong. Please try again."), { status: res.status });
  return data;
}

function withChapter(progress, date, chapter, done) {
  const rest = (progress[date] || []).filter((c) => c !== chapter);
  const next = { ...progress, [date]: done ? [...rest, chapter] : rest };
  if (!next[date].length) delete next[date];
  return next;
}

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null);
  const [progress, setProgress] = useState(loadLocal);
  const [books, setBooks] = useState(loadBooks);
  const [notes, setNotes] = useState({});
  const [checking, setChecking] = useState(true);
  const [notice, setNotice] = useState("");

  const apply = (data) => {
    setUser(data.user);
    setProgress(data.progress);
    setBooks(data.books || []);
    setNotes(data.notes);
  };
  const signedOut = () => {
    setUser(null);
    setProgress(loadLocal());
    setBooks(loadBooks());
    setNotes({});
  };

  useEffect(() => {
    api("GET", "me")
      .then(apply)
      .catch((err) => {
        if (err.status !== 401) setNotice("Accounts can't be reached right now. Your progress is being kept on this device.");
      })
      .finally(() => setChecking(false));
  }, []);

  const failed = (err) => {
    if (err.status === 401) signedOut();
    setNotice(err.status === 401 ? "You've been signed out. Sign in again to save your progress." : `That wasn't saved. ${err.message}`);
  };

  async function enter(path, form) {
    const before = loadLocal();
    const beforeBooks = loadBooks();
    let data = await api("POST", path, form);
    if (Object.keys(before).length || beforeBooks.length) {
      try {
        data = await api("POST", "progress/merge", { progress: before, books: beforeBooks });
        saveLocal({});
        saveLocal([], LOCAL_BOOKS);
      } catch {
        setNotice("You're signed in, but earlier progress on this device hasn't been added yet.");
      }
    }
    apply(data);
  }

  async function setRead(date, chapter, done) {
    const next = withChapter(progress, date, chapter, done);
    setProgress((p) => withChapter(p, date, chapter, done));
    setNotice("");
    if (!user) return saveLocal(next);
    try {
      await api("PUT", "progress", { date, chapter, done });
    } catch (err) {
      setProgress((p) => withChapter(p, date, chapter, !done));
      failed(err);
    }
  }

  // Sets a book's chapters all at once. Returns the way back, or nothing if it wasn't saved.
  async function setBook(book, { chapters, checked }) {
    const was = { chapters: bookState(book, progress, books).chapters, checked: books.includes(book) };
    const put = (to) => {
      const only = (list) => [...list.filter((b) => b !== book), ...(to.checked ? [book] : [])];
      setProgress((p) => withBook(p, book, to.chapters));
      setBooks(only);
      return { progress: withBook(progress, book, to.chapters), books: only(books) };
    };
    const next = put({ chapters, checked });
    setNotice("");
    if (!user) {
      saveLocal(next.progress);
      saveLocal(next.books, LOCAL_BOOKS);
      return was;
    }
    try {
      await api("PUT", "book", { book, chapters, checked });
      return was;
    } catch (err) {
      put(was);
      failed(err);
    }
  }

  async function saveNote(date, text, shared) {
    await api("PUT", "note", { date, text, shared });
    setNotes((n) => {
      const next = { ...n, [date]: { text: text.trim(), shared } };
      if (!text.trim()) delete next[date];
      return next;
    });
  }

  const value = {
    user, progress, books, notes, checking, notice, setNotice, setRead, setBook, saveNote,
    login: (form) => enter("auth/login", form),
    register: (form) => enter("auth/register", form),
    async logout() {
      try {
        await api("POST", "auth/logout", {});
        signedOut();
      } catch (err) {
        setNotice(err.message);
      }
    },
  };
  return <Store.Provider value={value}>{children}</Store.Provider>;
}
