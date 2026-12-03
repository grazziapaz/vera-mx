import { MoveDetail } from "@/components/hr";
import { MOVES } from "@/lib/content";

export function generateStaticParams() {
  return MOVES.map((move) => ({ id: move.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MoveDetail id={id} />;
}
