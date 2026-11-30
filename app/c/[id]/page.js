// app/c/[id]/page.js
import "../../globals.css";
import { getWorkerCard } from "../../../lib/store.js";
import Navbar from "../../../components/Navbar.js";
import WorkCard from "../../../components/WorkCard.js";
import ReferenceList from "../../../components/ReferenceList.js";
import DeleteCardButton from "../../../components/DeleteCardButton.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function CardPage({ params }) {
  const { id } = await params;
  const rawBase = (process.env.PUBLIC_BASE_URL || "").trim();
  const publicBaseUrl = (rawBase && !rawBase.includes("localhost") && !rawBase.includes("127.0.0.1"))
    ? rawBase
    : "https://thyword-chi.vercel.app";

  // Unified dual adapter: queries Supabase or local fallback cleanly
  const data = await getWorkerCard(id);

  if (!data || !data.card) {
    return (
      <>
        <Navbar />
        <main className="page-shell">
          <section className="card-panel">
            <h2 className="panel-title">We could not find this card.</h2>
            <a href="/" className="btn btn-primary">Go to home page</a>
          </section>
        </main>
      </>
    );
  }

  const { card, references } = data;
  const rated = references.filter((r) => typeof r.rating === "number" && r.rating >= 1);
  const averageRating =
    rated.length > 0
      ? Math.round((rated.reduce((sum, r) => sum + r.rating, 0) / rated.length) * 10) / 10
      : null;

  return (
    <>
      <Navbar />
      <main className="page-shell">
        <WorkCard
          card={card}
          referenceCount={references.length}
          averageRating={averageRating}
          publicBaseUrl={publicBaseUrl}
        />

        <div className="btn-row">
          <a href={`tel:+91${card.phone}`} className="btn btn-primary">
            Call {card.name}
          </a>
          <a
            href={`https://wa.me/91${card.phone}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
          >
            WhatsApp
          </a>
          <a href={`/c/${card.id}/reference`} className="btn btn-secondary">
            Add a reference
          </a>
        </div>

        <ReferenceList references={references} languageCode={card.languageCode} />

        <div className="delete-wrap">
          <DeleteCardButton cardId={card.id} cardName={card.name} />
        </div>
      </main>
    </>
  );
}
