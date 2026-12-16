
"use client";

import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Market = {
  id: number;
  name: string;
  district: string;
};

type PriceRecord = {
  id: number;
  crop: string;
  price: string;
  price_date: string;
  market: number;
};

export default function Home() {
  const [markets, setMarkets] = useState<Market[]>([]);
  const [prices, setPrices] = useState<PriceRecord[]>([]);
  const [selectedMarket, setSelectedMarket] = useState("");
  const [selectedCrop, setSelectedCrop] = useState("");

  const [crop, setCrop] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [priceDate, setPriceDate] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadPriceHistory(marketId: string) {
    if (!marketId) return;

    const response = await fetch(
      `https://crop-price-tracker.onrender.com/api/prices/history/?market=${marketId}`
    );

    if (!response.ok) {
      throw new Error("Failed to load price history.");
    }

    const data: PriceRecord[] = await response.json();
    setPrices(data);
  }

  useEffect(() => {
    async function loadMarkets() {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/api/markets/"
        );

        if (!response.ok) {
          throw new Error("Failed to load markets.");
        }

        const data: Market[] = await response.json();
        setMarkets(data);

        if (data.length > 0) {
          setSelectedMarket(String(data[0].id));
        }
      } catch {
        setError("Could not load markets. Please try again.");
        setLoading(false);
      }
    }

    loadMarkets();
  }, []);

  useEffect(() => {
    async function loadPrices() {
      if (!selectedMarket) return;

      setLoading(true);
      setError("");

      try {
        await loadPriceHistory(selectedMarket);
      } catch {
        setError("Could not load price history. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadPrices();
  }, [selectedMarket]);

  const crops = Array.from(new Set(prices.map((item) => item.crop)));

  useEffect(() => {
    if (crops.length > 0 && !crops.includes(selectedCrop)) {
      setSelectedCrop(crops[0]);
    }
  }, [prices, selectedCrop, crops]);

  const chartData = prices
    .filter((item) => item.crop === selectedCrop)
    .map((item) => ({
      date: item.price_date,
      price: Number(item.price),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormMessage("");
    setFormError("");

    if (!selectedMarket) {
      setFormError("Please select a market.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/prices/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            crop: crop.trim(),
            market: Number(selectedMarket),
            price: newPrice,
            price_date: priceDate,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const message =
          typeof data === "object"
            ? Object.values(data).flat().join(" ")
            : "Could not save price.";

        throw new Error(message);
      }

      setFormMessage("Price added successfully!");
      setCrop("");
      setNewPrice("");
      setPriceDate("");

      await loadPriceHistory(selectedMarket);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <header className="mb-8 rounded-xl bg-green-800 p-6 text-white">
        <h1 className="text-3xl font-bold">Crop Price Tracker</h1>
        <p className="mt-2 text-green-100">
          Monitor crop prices across different markets.
        </p>
      </header>

      <section className="mb-8 rounded-xl bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-bold">Add New Crop Price</h2>

        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="new-crop" className="mb-2 block font-medium">
              Crop name
            </label>
            <input
              id="new-crop"
              value={crop}
              onChange={(event) => setCrop(event.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 p-3"
              placeholder="Example: Maize"
            />
          </div>

          <div>
            <label htmlFor="new-market" className="mb-2 block font-medium">
              Market
            </label>
            <select
              id="new-market"
              value={selectedMarket}
              onChange={(event) => setSelectedMarket(event.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 p-3"
            >
              {markets.map((market) => (
                <option key={market.id} value={market.id}>
                  {market.name} - {market.district}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="new-price" className="mb-2 block font-medium">
              Price (RWF)
            </label>
            <input
              id="new-price"
              type="number"
              min="0.01"
              step="0.01"
              value={newPrice}
              onChange={(event) => setNewPrice(event.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 p-3"
              placeholder="Example: 1200"
            />
          </div>

          <div>
            <label htmlFor="new-date" className="mb-2 block font-medium">
              Price date
            </label>
            <input
              id="new-date"
              type="date"
              value={priceDate}
              onChange={(event) => setPriceDate(event.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 p-3"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-green-700 p-3 font-semibold text-white hover:bg-green-800 disabled:opacity-50 sm:col-span-2"
          >
            {saving ? "Saving..." : "Add Price"}
          </button>
        </form>

        {formMessage && (
          <p className="mt-4 text-green-700">{formMessage}</p>
        )}

        {formError && (
          <p className="mt-4 text-red-600">{formError}</p>
        )}
      </section>

      <section className="mb-8 rounded-xl bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-bold">Price History Chart</h2>

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="market" className="mb-2 block font-medium">
              Select Market
            </label>
            <select
              id="market"
              value={selectedMarket}
              onChange={(event) => setSelectedMarket(event.target.value)}
              className="w-full rounded-lg border border-slate-300 p-3"
            >
              {markets.map((market) => (
                <option key={market.id} value={market.id}>
                  {market.name} - {market.district}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="chart-crop" className="mb-2 block font-medium">
              Select Crop
            </label>
            <select
              id="chart-crop"
              value={selectedCrop}
              onChange={(event) => setSelectedCrop(event.target.value)}
              className="w-full rounded-lg border border-slate-300 p-3"
            >
              {crops.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading && <p>Loading price history...</p>}
        {error && <p className="text-red-600">{error}</p>}

        {!loading && !error && chartData.length === 0 && (
          <p>No price history available for this market and crop.</p>
        )}

        {!loading && !error && chartData.length > 0 && (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="price"
                  name="Price"
                  stroke="#15803d"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="rounded-xl bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-bold">Markets</h2>

        {markets.length === 0 ? (
          <p>No markets available.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {markets.map((market) => (
              <div
                key={market.id}
                className="rounded-lg border border-slate-200 p-4"
              >
                <h3 className="font-semibold">{market.name}</h3>
                <p className="text-slate-500">{market.district}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
