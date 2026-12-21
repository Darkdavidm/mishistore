import { getStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/functions";

const STORE_NAME = "mishistore-stock";
const KEY = "sold_out_ids";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
  "Content-Type": "application/json; charset=utf-8",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: NO_CACHE_HEADERS,
  });
}

async function readSoldOutIds(): Promise<string[]> {
  const store = getStore({ name: STORE_NAME, consistency: "strong" });
  const raw = await store.get(KEY, { type: "json", consistency: "strong" });
  if (!Array.isArray(raw)) {
    return [];
  }
  return Array.from(new Set(raw.map((id) => String(id).trim()).filter(Boolean)));
}

export default async (req: Request, _context: Context) => {
  if (req.method === "GET") {
    try {
      const soldOutIds = await readSoldOutIds();
      return jsonResponse({ soldOutIds });
    } catch (err) {
      return jsonResponse(
        { error: "No se pudo leer el estado de inventario.", details: String(err) },
        500
      );
    }
  }

  if (req.method === "POST") {
    const expectedPin = (Netlify.env.get("STOCK_ADMIN_PIN") || "").trim();
    if (!expectedPin) {
      return jsonResponse(
        {
          error:
            "Configura la variable de entorno STOCK_ADMIN_PIN en Netlify (Site configuration > Environment variables).",
        },
        503
      );
    }

    let body: { productId?: unknown; soldOut?: unknown; pin?: unknown };
    try {
      body = (await req.json()) as { productId?: unknown; soldOut?: unknown; pin?: unknown };
    } catch {
      return jsonResponse({ error: "Solicitud JSON inválida." }, 400);
    }

    const providedPin = String(body.pin || "").trim();
    if (!providedPin || providedPin !== expectedPin) {
      return jsonResponse({ error: "PIN incorrecto." }, 401);
    }

    const productId = String(body.productId || "").trim();
    if (!productId || productId.length > 120) {
      return jsonResponse({ error: "productId inválido." }, 400);
    }

    const soldOut = Boolean(body.soldOut);

    try {
      const store = getStore({ name: STORE_NAME, consistency: "strong" });
      const current = new Set(await readSoldOutIds());
      if (soldOut) {
        current.add(productId);
      } else {
        current.delete(productId);
      }
      const nextIds = Array.from(current);
      await store.setJSON(KEY, nextIds);
      return jsonResponse({ ok: true, soldOutIds: nextIds });
    } catch (err) {
      return jsonResponse(
        { error: "No se pudo guardar el estado de inventario.", details: String(err) },
        500
      );
    }
  }

  return jsonResponse({ error: "Método no permitido." }, 405);
};

export const config: Config = {
  path: "/api/stock",
  method: ["GET", "POST"],
};
