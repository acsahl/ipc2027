export default function PlanTabs({ year }) {
  return (
    <nav className="tabs" aria-label="Plan view">
      <a href="#/plan" aria-current={year ? undefined : "page"}>By month</a>
      <a href="#/plan/year" aria-current={year ? "page" : undefined}>Whole year</a>
    </nav>
  );
}
