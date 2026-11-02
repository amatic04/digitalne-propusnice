import PassStats from "@/components/PassStats";
import { getPassStats } from "@/services/passes";
import { connection } from "next/server";

export default async function HomePage() {
  await connection();

  const stats = await getPassStats();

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