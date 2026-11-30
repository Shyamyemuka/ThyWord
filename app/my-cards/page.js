// app/my-cards/page.js — Alias route for /created-cards
import CreatedCardsPage from "../created-cards/page.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default function MyCardsAliasPage(props) {
  return <CreatedCardsPage {...props} />;
}
