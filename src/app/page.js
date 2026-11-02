import PassStats from "@/components/PassStats";
import { getPassStats } from "@/services/passes";

export default function HomePage() {
  const stats = getPassStats();

  return (
    <main>
      <h1>Digitalne propusnice</h1>
      <p>Aplikacija za izdavanje i upravljanje propusnicama.</p>

      <PassStats
        totalCount={stats.totalCount}
        activeCount={stats.activeCount}
      />
    </main>
  );
}