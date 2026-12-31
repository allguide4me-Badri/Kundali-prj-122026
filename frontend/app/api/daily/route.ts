export const runtime = "nodejs";

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: { code: "invalid_json", message: "Send a valid JSON request." } }, { status: 400 });
  }

  const backend = process.env.BACKEND_URL?.replace(/\/+$/, "") || (process.env.RENDER ? null : "http://127.0.0.1:8000");
  if (!backend) {
    return Response.json({ error: { code: "configuration_error", message: "The calculation service is not configured. Set BACKEND_URL on the web service." } }, { status: 503 });
  }

  try {
    const response = await fetch(`${backend}/api/v1/daily`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload), cache: "no-store", signal: AbortSignal.any([request.signal, AbortSignal.timeout(90000)]),
    });
    const data = await response.json();
    return Response.json(data, { status: response.status });
  } catch {
    return Response.json({ error: { code: "calculation_service_unavailable", message: "The calculation service is starting or temporarily unavailable. Please try again in a minute." } }, { status: 503 });
  }
}
