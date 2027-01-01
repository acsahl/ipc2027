import { useState } from "react";
import AuthDialog from "./components/AuthDialog.jsx";
import { Icon } from "./components/Icons.jsx";
import { useToday } from "./lib/dates.js";
import { useRoute } from "./lib/route.js";
import { useStore } from "./lib/store.jsx";
import Group from "./pages/Group.jsx";
import Me from "./pages/Me.jsx";
import Plan from "./pages/Plan.jsx";
import Read from "./pages/Read.jsx";
import Year from "./pages/Year.jsx";
import Today from "./pages/Today.jsx";
import { YEAR, isDate } from "../shared/plan.js";

const TABS = [["today", "Today", "#/"], ["plan", "Plan", "#/plan"], ["group", "Group", "#/group"], ["me", "Me", "#/me"]];

export default function App() {
  const [page = "today", date, slug] = useRoute();
  const [auth, setAuth] = useState(null);
  const { user, checking, notice, setNotice } = useStore();
  const today = useToday();
  const shown = isDate(date) && date.startsWith(String(YEAR)) ? date : today;

  return (
    <>
      <header className="top">
        <a className="brand" href="#/">Daily Word <span>IPC Florida</span></a>
        <nav aria-label="Main">
          {TABS.map(([id, label, href]) => (
            <a key={id} href={href} aria-current={page === id || (id === "today" && (page === "day" || page === "read")) ? "page" : undefined}>
              <Icon name={id} />{label}
            </a>
          ))}
        </nav>
        {!user && !checking && (
          <div className="auth-links">
            <button className="link" onClick={() => setAuth("login")}>Sign in</button>
            <button className="secondary small" onClick={() => setAuth("register")}>Join</button>
          </div>
        )}
      </header>
      {notice && (
        <div className="notice" role="alert">
          <span>{notice}</span>
          <button className="icon-button" aria-label="Dismiss" onClick={() => setNotice("")}>×</button>
        </div>
      )}
      <main>
        {page === "read" ? <Read date={date} slug={slug} />
          : page === "plan" ? (date === "year" ? <Year /> : <Plan today={today} />)
          : page === "group" ? <Group today={today} openAuth={setAuth} />
          : page === "me" ? <Me today={today} openAuth={setAuth} />
          : <Today date={shown} today={today} openAuth={setAuth} />}
      </main>
      {auth && <AuthDialog mode={auth} setMode={setAuth} onClose={() => setAuth(null)} />}
    </>
  );
}
