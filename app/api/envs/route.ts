import { configuredBackends } from "@/lib/backends";

// The backends this deployment has, by name only.
export function GET() {
  return Response.json(configuredBackends(), { headers: { "cache-control": "no-store" } });
}
