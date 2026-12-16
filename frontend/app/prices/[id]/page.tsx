
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";

const API_URL = "https://crop-price-tracker.onrender.com";

type PriceRecord = {
  id: number;
  crop: string;
  price: string;
  price_date: string;
  market: number;
};

type Market = {
  id: number;
  name: string;
  district: string;
};

function PriceDetailContent() {
  const params = useParams();
  const id = params.id as string;

  const [record, setRecord] = useState<PriceRecord | null>(null);
  const [market, setMarket] = useState<Market | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDetails() {
      try {
        const [priceResponse, marketsResponse] = await Promise.all([
          fetch(`${API_URL}/api/prices/${id}/`),
          fetch(`${API_URL}/api/markets/`),
        ]);

        if (priceResponse.status === 404) {
          throw new Error("Price record not found.");
        }

        if (!priceResponse.ok || !marketsResponse.ok) {
          throw new Error("Could not load price details.");
        }

        const priceData: PriceRecord = await priceResponse.json();
        const marketsData: Market[] = await marketsResponse.json();

        setRecord(priceData);
        setMarket(
          marketsData.find((item) => item.id === priceData.market) ?? null
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    if (id) loadDetails();
  }, [id]);

  return (
    <main className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="mx-auto max-w-2xl rounded-xl bg-white p-6 shadow">
        <h1 className="mb-6 text-2xl font-bold">Price Details</h1>

        {loading && <p>Loading price details...</p>}
        {error && <p className="text-red-600">{error}</p>}

        {!loading && !error && record && (
          <div className="space-y-4">
            <div>
              <p className="text-sm text-slate-500">Crop</p>
              <p className="text-lg font-semibold">{record.crop}</p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Market</p>
              <p className="text-lg font-semibold">
                {market ? market.name : "Unknown market"}
              </p>
              <p className="text-slate-500">{market?.district ?? ""}</p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Price</p>
              <p className="text-2xl font-bold text-green-700">
                {record.price} RWF
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Price Date</p>
              <p className="font-semibold">{record.price_date}</p>
            </div>

            <p className="text-sm text-slate-400">
              Record ID: {record.id}
            </p>
          </div>
        )}

        <a
          href="/"
          className="mt-8 inline-block rounded-lg bg-green-700 px-5 py-3 text-white hover:bg-green-800"
        >
          Back to Dashboard
        </a>
      </div>
    </main>
  );
}

export default function PriceDetailPage() {
  return (
    <Suspense fallback={<p className="p-6">Loading price page...</p>}>
      <PriceDetailContent />
    </Suspense>
  );
}
