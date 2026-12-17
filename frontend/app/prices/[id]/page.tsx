
import PriceDetailClient from "./PriceDetailClient";

export default async function PriceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <PriceDetailClient id={id} />;
}
