import { notFound } from "next/navigation";
import GamePlayer from "../../../_components/game-player";
import { GAMES } from "../../../_data/games";

export function generateStaticParams() {
  return GAMES.map((g) => ({ id: g.id }));
}

export default async function Play({ params }: PageProps<"/juegos/[id]/jugar">) {
  const { id } = await params;
  const game = GAMES.find((g) => g.id === id);
  if (!game) notFound();

  return <GamePlayer key={game.id} game={game} />;
}
