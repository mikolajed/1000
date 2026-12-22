import { loadBook } from "@/lib/auth";
import { asLocale } from "@/messages";
export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const locale = asLocale((await params).locale);
  const book = await loadBook(locale);
  return new Response(
    JSON.stringify({ schemaVersion: 1, exportedAt: new Date().toISOString(), ...book }, null, 2),
    {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="tysiac-${new Date().toISOString().slice(0, 10)}.json"`,
        "Cache-Control": "private, no-store",
      },
    },
  );
}
