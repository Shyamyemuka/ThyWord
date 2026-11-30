// app/card/[id]/page.js — Alias route for /c/[id]
import CardPage from "../../c/[id]/page.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default function CardAliasPage(props) {
  return <CardPage {...props} />;
}
