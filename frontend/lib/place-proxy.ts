export async function forwardPlaceRequest(request: Request, action: "countries" | "search") {
  const backend = process.env.BACKEND_URL?.replace(/\/+$/, "") || (process.env.RENDER ? null : "http://127.0.0.1:8000");
  if (!backend) return Response.json({error:{code:"configuration_error",message:"Place search is not configured. You can enter coordinates manually."}},{status:503});
  const params = new URLSearchParams();
  if (action === "search") {
    const input = new URL(request.url).searchParams;
    params.set("country", input.get("country") || "");
    params.set("q", input.get("q") || "");
    params.set("limit", "10");
  }
  try {
    const response = await fetch(`${backend}/api/v1/places/${action}${params.size ? `?${params}` : ""}`, {
      cache: "no-store", signal: AbortSignal.any([request.signal, AbortSignal.timeout(90000)]),
    });
    return Response.json(await response.json(), {status:response.status});
  } catch {
    return Response.json({error:{code:"place_service_unavailable",message:"Place search is temporarily unavailable. Try again or enter coordinates manually."}},{status:503});
  }
}
