export async function onRequestGet({ params, env }) {
  const variables = {
    recibo: "RECIBO_URL",
    mediciones: "MEDICIONES_URL"
  };

  const key = Object.prototype.hasOwnProperty.call(
    variables, params.fuente
  ) ? variables[params.fuente] : null;

  if (!key) {
    return new Response("Fuente desconocida", { status: 404 });
  }

  if (!env[key]) {
    return new Response("Falta configurar " + key, { status: 503 });
  }

  try {
    const url = new URL(env[key]);

    if (
      url.protocol !== "https:" ||
      ![
        "www.dropbox.com",
        "dl.dropbox.com",
        "dl.dropboxusercontent.com"
      ].includes(url.hostname)
    ) {
      return new Response("URL de Dropbox inválida", { status: 500 });
    }

    url.searchParams.delete("raw");
    url.searchParams.set("dl", "1");

    const upstream = await fetch(url.toString(), {
      redirect: "follow"
    });

    if (!upstream.ok) {
      return new Response(
        "Dropbox respondió " + upstream.status,
        { status: 502 }
      );
    }

    const type = upstream.headers.get("content-type") || "";

    if (type.includes("text/html")) {
      return new Response(
        "Dropbox devolvió una página HTML",
        { status: 502 }
      );
    }

    return new Response(upstream.body, {
      headers: {
        "Content-Type": params.fuente === "recibo"
          ? "application/octet-stream"
          : "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff"
      }
    });

  } catch {
    return new Response(
      "No se pudo consultar Dropbox",
      { status: 502 }
    );
  }
}
