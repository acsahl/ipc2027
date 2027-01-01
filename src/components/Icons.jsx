const PATHS = {
  today: "M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 10h16M8 3v4M16 3v4",
  plan: "M5 6h14M5 12h14M5 18h9",
  group: "M9 12.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 19c0-3.300 2.700-5 6-5s6 1.700 6 5M15.500 6a3 3 0 0 1 0 6M17 14.500c2.400.5 4 2 4 4.500",
  me: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20c0-4 3.300-6 7.500-6s7.500 2 7.500 6",
};
export const Icon = ({ name }) => (
  <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);
export const Check = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    <path d="M3 8.5l3.2 3L13 4.5" />
  </svg>
);
