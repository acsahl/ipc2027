import { useEffect, useState } from "react";

export function localToday() {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
}

const format = (options) => {
  const f = new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" });
  return (date) => f.format(new Date(`${date}T00:00:00Z`));
};
export const longDate = format({ weekday: "long", month: "long", day: "numeric" });
export const shortDate = format({ month: "short", day: "numeric" });
export const monthName = format({ month: "long" });
export const weekday = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();

// Moves to the new day when the app is reopened or left open past midnight.
export function useToday() {
  const [today, setToday] = useState(localToday);
  useEffect(() => {
    const check = () => setToday(localToday());
    const timer = setInterval(check, 60000);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
  return today;
}
