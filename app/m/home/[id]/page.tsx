import { DossierScreen } from "@/components/mobile";
import { HOMES } from "@/lib/content";

export function generateStaticParams() {
  return HOMES.map((home) => ({ id: home.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DossierScreen id={id} />;
}
