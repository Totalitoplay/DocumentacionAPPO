// El token vive en los secretos de Cloudflare, nunca en este archivo.
const escapar = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function onRequestPost({ request, env }) {
  try {
    const form = await request.formData();
    const qr = String(form.get("qr") || "Sin QR").slice(0, 300);
    const ubicacion = String(form.get("ubicacion") || "Sin ubicación").slice(0, 500);
    const foto = form.get("foto");
    const mensaje = `📋 <b>Nuevo registro</b>\n\n🔹 <b>QR:</b> ${escapar(qr)}\n📍 <b>Ubicación:</b> ${escapar(ubicacion)}`;

    const datos = new FormData();
    datos.append("chat_id", env.CHAT_ID);
    datos.append("parse_mode", "HTML");
    const hayFoto = foto && typeof foto !== "string";
    if (hayFoto) {
      datos.append("photo", foto, foto.name);
      datos.append("caption", mensaje);
    } else {
      datos.append("text", mensaje);
    }

    const metodo = hayFoto ? "sendPhoto" : "sendMessage";
    const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${metodo}`, { method: "POST", body: datos });
    const res = await r.json();
    return Response.json({ ok: res.ok, description: res.description }, { status: res.ok ? 200 : 502 });
  } catch {
    return Response.json({ ok: false, description: "Error en el servidor" }, { status: 500 });
  }
}
