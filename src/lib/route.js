import { useEffect, useState } from "react";

// Addresses live after the # so every page works on any static host.
const read = () => decodeURIComponent(window.location.hash.replace(/^#\/?/, "")).split("/").filter(Boolean);

export function useRoute() {
  const [parts, setParts] = useState(read);
  useEffect(() => {
    const change = () => {
      setParts(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  return parts;
}

export const go = (path) => {
  window.location.hash = `/${path}`;
};
export const readPath = (date, chapter) => `read/${date}/${chapter.replaceAll(" ", "-")}`;
