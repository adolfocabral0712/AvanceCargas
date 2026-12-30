export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    if (request.method !== "GET") return new Response("Método no permitido", {status: 405});
    const routes = {"/api/recibo": "RECIBO_URL", "/api/mediciones": "MEDICIONES_URL"};
    const key = Object.prototype.hasOwnProperty.call(routes, url.pathname) ? routes[url.pathname] : null;
    if (!key) return new Response("Ruta desconocida", {status: 404});
    if (!env[key]) return new Response("Falta configurar " + key, {status: 503});
    try {
      const source = new URL(env[key]);
      if (source.protocol !== "https:" || !["www.dropbox.com","dl.dropbox.com","dl.dropboxusercontent.com"].includes(source.hostname)) {
        return new Response("URL de Dropbox inválida", {status: 500});
      }
      source.searchParams.delete("raw");
      source.searchParams.set("dl","1");
      const upstream = await fetch(source.toString(), {redirect: "follow"});
      if (!upstream.ok || (upstream.headers.get("content-type") || "").includes("text/html")) {
        return new Response("Dropbox no devolvió el archivo", {status: 502});
      }
      return new Response(upstream.body, {headers: {
        "Content-Type": key === "RECIBO_URL" ? "application/octet-stream" : "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff"
      }});
    } catch {
      return new Response("No se pudo consultar Dropbox", {status: 502});
    }
  }
};
