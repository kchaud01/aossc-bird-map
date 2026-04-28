import { NextRequest } from "next/server";

// Proxies eBird /v2/data/obs/geo/recent so the API key stays server-side.
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");
  const dist = searchParams.get("dist") ?? "25";
  const back = searchParams.get("back") ?? "14";

  if (!lat || !lng) {
    return Response.json({ error: "lat and lng are required" }, { status: 400 });
  }

  const apiKey = process.env.EBIRD_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "eBird API key not configured" }, { status: 500 });
  }

  const url =
    `https://api.ebird.org/v2/data/obs/geo/recent?lat=${lat}&lng=${lng}` +
    `&dist=${dist}&back=${back}&maxResults=50&fmt=json`;

  const res = await fetch(url, {
    headers: { "X-eBirdApiToken": apiKey },
    next: { revalidate: 300 }, // cache for 5 min
  });

  if (!res.ok) {
    const text = await res.text();
    return Response.json({ error: text }, { status: res.status });
  }

  const data = await res.json();
  return Response.json(data);
}
