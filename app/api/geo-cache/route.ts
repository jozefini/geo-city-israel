import saved from "@/lib/geo-cache.json";

// Places of the cities OpenStreetMap could not place by name, kept in the
// repository. Read only: new placements stay in the browser.
export function GET() {
  return Response.json(saved);
}
