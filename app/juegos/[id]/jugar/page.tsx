import { Suspense } from "react";
import { notFound } from "next/navigation";
import GamePlayer from "../../../_components/game-player";
import { GAMES } from "../../../_data/games";

export function generateStaticParams() {
  return GAMES.map((g) => ({ id: g.id }));
}

export default function PlayPage({ params }: PageProps<"/juegos/[id]/jugar">) {
  return (
    <Suspense fallback={<div className="av-player" />}>
      {params.then(({ id }) => (
        <Play id={id} />
      ))}
    </Suspense>
  );
}

function Play({ id }: { id: string }) {
  const game = GAMES.find((g) => g.id === id);
  if (!game) notFound();

  return <GamePlayer key={game.id} game={game} />;
}
