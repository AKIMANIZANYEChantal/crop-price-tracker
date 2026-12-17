import { Suspense } from "react";
import PriceDetailClient from "./PriceDetailClient";

async function PriceDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <PriceDetailClient id={id} />;
}

export default function PriceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-6">Loading price details...</p>}>
      <PriceDetailContent params={params} />
    </Suspense>
  );
}