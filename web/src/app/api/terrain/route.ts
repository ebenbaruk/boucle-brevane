import { terrain, techVisits } from "@/lib/terrain";

export const maxDuration = 60;

export async function POST(req: Request) {
  const { matricule, transcript } = (await req.json()) as { matricule: string; transcript: string };
  return Response.json(await terrain(matricule, transcript));
}

export async function GET(req: Request) {
  const m = new URL(req.url).searchParams.get("m") || "";
  return Response.json(techVisits(m));
}
