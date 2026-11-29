// app/c/[id]/page.js
import "../../globals.css";
import { readOnly } from "../../../lib/store.js";
import WorkCard from "../../../components/WorkCard.js";
import ReferenceList from "../../../components/ReferenceList.js";
import DeleteCardButton from "../../../components/DeleteCardButton.js";

export const dynamic = "force-dynamic";

export default async function CardPage({ params }) {
  const { id } = await params;
  const publicBaseUrl = process.env.PUBLIC_BASE_URL || "";

  const data = readOnly((db) => {
    const card = db.cards[id];
    if (!card) return null;
    const { deleteToken, ...safeCard } = card;
    const references = Object.values(db.references)
      .filter((r) => r.cardId === id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(({ phoneHash, ...rest }) => ({
        ...rest,
        audioUrl: `/api/audio/${rest.audioFile}`,
      }));
    return { card: safeCard, references };
  });

  if (!data) {
    return (
      <main className="page-shell">
        <header className="app-header">
          <h1 className="brand-title"><a href="/">ThyWord</a></h1>
        </header>
        <section className="card-panel">
          <h2 className="panel-title">We could not find this card.</h2>
          <a href="/" className="btn btn-primary">Go to home page</a>
        </section>
      </main>
    );
  }

  const { card, references } = data;

  return (
    <main className="page-shell">
      <header className="app-header">
        <h1 className="brand-title"><a href="/">ThyWord</a></h1>
      </header>

      <WorkCard
        card={card}
        referenceCount={references.length}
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
        <DeleteCardButton cardId={card.id} />
      </div>
    </main>
  );
}
