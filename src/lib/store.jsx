import { createContext, useContext, useEffect, useState } from "react";

const LOCAL = "ipc2027.progress";
const Store = createContext(null);
export const useStore = () => useContext(Store);

function loadLocal() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL)) || {};
  } catch {
    return {};
  }
}
function saveLocal(progress) {
  try {
    if (Object.keys(progress).length) localStorage.setItem(LOCAL, JSON.stringify(progress));
    else localStorage.removeItem(LOCAL);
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
  const [notes, setNotes] = useState({});
  const [checking, setChecking] = useState(true);
  const [notice, setNotice] = useState("");

  const apply = (data) => {
    setUser(data.user);
    setProgress(data.progress);
    setNotes(data.notes);
  };
  const signedOut = () => {
    setUser(null);
    setProgress(loadLocal());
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
    let data = await api("POST", path, form);
    if (Object.keys(before).length) {
      try {
        data = await api("POST", "progress/merge", { progress: before });
        saveLocal({});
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

  async function saveNote(date, text, shared) {
    await api("PUT", "note", { date, text, shared });
    setNotes((n) => {
      const next = { ...n, [date]: { text: text.trim(), shared } };
      if (!text.trim()) delete next[date];
      return next;
    });
  }

  const value = {
    user, progress, notes, checking, notice, setNotice, setRead, saveNote,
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
