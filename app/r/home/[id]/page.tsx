import { RenterDossier } from "@/components/renter";
import { LISTINGS } from "@/lib/content";

export function generateStaticParams() {
  return LISTINGS.map((listing) => ({ id: listing.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RenterDossier id={id} />;
}
