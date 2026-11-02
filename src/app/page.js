import { passes } from "@/data/passes";
import PassStats from "@/components/PassStats";

export default function HomePage() {
  const totalCount = passes.length;

  const activeCount = passes.filter(function (pass) {
    return pass.status === "ACTIVE";
  }).length;

  return (
    <main>
      <h1>Digitalne propusnice</h1>
      <p>Aplikacija za izdavanje i upravljanje propusnicama.</p>

      <PassStats
        totalCount={totalCount}
        activeCount={activeCount}
      />
    </main>
  );
}