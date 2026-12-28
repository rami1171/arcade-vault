"use client";

import Link from "next/link";
import { useState } from "react";
import { GAMES } from "../_data/games";
import { seededScores, type ScoreRow } from "../_data/scores";
import { useSession } from "./session";

function PodiumSlot({ row, place }: { row: ScoreRow; place: "gold" | "silver" | "bronze" }) {
  const gold = place === "gold";
  return (
    <div className={`podium-slot ${place}`}>
      {gold && (
        <div className="pixel" style={{ fontSize: 9, color: "var(--gold)", letterSpacing: "0.18em" }}>
          CAMPEÓN
        </div>
      )}
      <div className="rank-num" style={gold ? { fontSize: 36, marginTop: 4 } : undefined}>
        {String(row.rank).padStart(2, "0")}
      </div>
      <div className="name">{row.name}</div>
      <div className="score" style={gold ? { fontSize: 20 } : undefined}>
        {row.score.toLocaleString("es-ES")}
      </div>
      <div className="date">{row.date}</div>
    </div>
  );
}

export default function HallOfFame() {
  const { user } = useSession();
  const [tab, setTab] = useState(GAMES[0].id);

  const game = GAMES.find((g) => g.id === tab) ?? GAMES[0];
  const rows = seededScores(tab.length * 23 + 7, 12);
  // Marca ficticia del usuario, igual que en la plantilla.
  const youRank = 8 + (tab.length % 4);
  const youScore = rows[5].score - 2400;

  return (
    <div className="av-hall fade-in">
      <div className="hall-head">
        <h1>SALÓN DE LA FAMA</h1>
        <p className="pixel" style={{ fontSize: 10 }}>LOS NOMBRES QUE NUNCA SE BORRAN DE LA PANTALLA</p>
      </div>

      <div className="hall-tabs">
        {GAMES.map((g) => (
          <button
            key={g.id}
            type="button"
            className={tab === g.id ? "chip active" : "chip"}
            aria-pressed={tab === g.id}
            onClick={() => setTab(g.id)}
          >
            {g.title}
          </button>
        ))}
      </div>

      <div className="podium">
        <PodiumSlot row={rows[1]} place="silver" />
        <PodiumSlot row={rows[0]} place="gold" />
        <PodiumSlot row={rows[2]} place="bronze" />
      </div>

      <div className="hall-table">
        <div className="th">
          <div>RANGO</div>
          <div>JUGADOR</div>
          <div>PUNTUACIÓN</div>
          <div>FECHA</div>
        </div>
        {rows.map((r, i) => (
          <div
            key={r.name + i}
            className={i < 3 ? `tr top${i + 1}` : "tr"}
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="rk">#{String(r.rank).padStart(2, "0")}</div>
            <div className="pl">{r.name}</div>
            <div className="sc">{r.score.toLocaleString("es-ES")}</div>
            <div className="dt">{r.date}</div>
          </div>
        ))}
        {user && (
          <>
            <div className="tr you-label">▸ TU MEJOR MARCA EN {game.title}</div>
            <div className="tr you" style={{ animationDelay: `${rows.length * 50 + 50}ms` }}>
              <div className="rk" style={{ color: "var(--yellow)" }}>#{String(youRank).padStart(2, "0")}</div>
              <div className="pl" style={{ color: "var(--yellow)" }}>{user.name}</div>
              <div className="sc" style={{ color: "var(--yellow)", textShadow: "0 0 6px rgba(245,255,0,0.5)" }}>
                {youScore.toLocaleString("es-ES")}
              </div>
              <div className="dt">11/05/2026</div>
            </div>
          </>
        )}
      </div>

      <div style={{ textAlign: "center", marginTop: 32 }}>
        <Link href="/biblioteca" className="btn lg">
          VOLVER A LA BIBLIOTECA
        </Link>
      </div>
    </div>
  );
}
