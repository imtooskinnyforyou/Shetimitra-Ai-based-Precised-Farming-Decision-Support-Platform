"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, Minus, RefreshCw, Search, IndianRupee, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

interface MarketPrice {
  commodity: string;
  variety: string;
  market: string;
  state: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  trend: "up" | "down" | "stable";
  changePercent: number;
  unit: string;
  lastUpdated: string;
}

// Realistic mock mandi data (in production, replace with data.gov.in Agmarknet API)
const generateMarketData = (): MarketPrice[] => [
  { commodity: "Wheat", variety: "Sharbati", market: "Indore", state: "MP", minPrice: 2200, maxPrice: 2450, modalPrice: 2320, trend: "up", changePercent: 1.8, unit: "Quintal", lastUpdated: "Today" },
  { commodity: "Rice", variety: "Basmati", market: "Karnal", state: "Haryana", minPrice: 3800, maxPrice: 4200, modalPrice: 4050, trend: "up", changePercent: 0.9, unit: "Quintal", lastUpdated: "Today" },
  { commodity: "Maize", variety: "Yellow", market: "Davangere", state: "Karnataka", minPrice: 1700, maxPrice: 1950, modalPrice: 1820, trend: "down", changePercent: -1.2, unit: "Quintal", lastUpdated: "Today" },
  { commodity: "Sugarcane", variety: "Co-86032", market: "Pune", state: "Maharashtra", minPrice: 280, maxPrice: 310, modalPrice: 295, trend: "stable", changePercent: 0.0, unit: "Quintal", lastUpdated: "Today" },
  { commodity: "Cotton", variety: "Shankar-6", market: "Rajkot", state: "Gujarat", minPrice: 6200, maxPrice: 6800, modalPrice: 6500, trend: "up", changePercent: 2.3, unit: "Quintal", lastUpdated: "Today" },
  { commodity: "Soybean", variety: "JS-335", market: "Latur", state: "Maharashtra", minPrice: 4100, maxPrice: 4600, modalPrice: 4380, trend: "down", changePercent: -0.7, unit: "Quintal", lastUpdated: "Today" },
  { commodity: "Groundnut", variety: "Bold", market: "Junagadh", state: "Gujarat", minPrice: 5200, maxPrice: 5800, modalPrice: 5500, trend: "up", changePercent: 1.5, unit: "Quintal", lastUpdated: "Today" },
  { commodity: "Onion", variety: "Red Medium", market: "Lasalgaon", state: "Maharashtra", minPrice: 800, maxPrice: 1400, modalPrice: 1100, trend: "down", changePercent: -5.2, unit: "Quintal", lastUpdated: "Today" },
  { commodity: "Tomato", variety: "Hybrid", market: "Kolar", state: "Karnataka", minPrice: 400, maxPrice: 1200, modalPrice: 750, trend: "up", changePercent: 12.0, unit: "Quintal", lastUpdated: "Today" },
  { commodity: "Potato", variety: "Kufri Jyoti", market: "Agra", state: "UP", minPrice: 600, maxPrice: 900, modalPrice: 750, trend: "stable", changePercent: 0.3, unit: "Quintal", lastUpdated: "Today" },
  { commodity: "Chickpea", variety: "Desi", market: "Bikaner", state: "Rajasthan", minPrice: 4800, maxPrice: 5400, modalPrice: 5100, trend: "up", changePercent: 0.6, unit: "Quintal", lastUpdated: "Today" },
  { commodity: "Mustard", variety: "Yellow", market: "Bharatpur", state: "Rajasthan", minPrice: 4900, maxPrice: 5300, modalPrice: 5100, trend: "stable", changePercent: -0.2, unit: "Quintal", lastUpdated: "Today" },
];

const msps: Record<string, number> = {
  Wheat: 2275,
  Rice: 2183,
  Maize: 1962,
  Soybean: 4600,
  Groundnut: 6783,
  Sugarcane: 315,
  Cotton: 6620,
  Chickpea: 5440,
  Mustard: 5650,
};

const TrendIcon = ({ trend, pct }: { trend: string; pct: number }) => {
  if (trend === "up") return <TrendingUp className="h-4 w-4 text-green-400" />;
  if (trend === "down") return <TrendingDown className="h-4 w-4 text-red-400" />;
  return <Minus className="h-4 w-4 text-yellow-400" />;
};

export default function MarketPricesPage() {
  const [data, setData] = useState<MarketPrice[]>([]);
  const [search, setSearch] = useState("");
  const [lastRefreshed, setLastRefreshed] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    setData(generateMarketData());
  }, []);

  function refresh() {
    setRefreshing(true);
    setTimeout(() => {
      setData(generateMarketData());
      setLastRefreshed(new Date());
      setRefreshing(false);
    }, 800);
  }

  const filtered = data.filter(
    (d) =>
      d.commodity.toLowerCase().includes(search.toLowerCase()) ||
      d.market.toLowerCase().includes(search.toLowerCase()) ||
      d.state.toLowerCase().includes(search.toLowerCase())
  );

  const topMovers = [...data].sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent)).slice(0, 4);

  return (
    <div className="container mx-auto max-w-7xl py-12 px-4">
      <div className="text-center space-y-2 mb-10">
        <h1 className="text-4xl font-extrabold text-foreground sm:text-5xl font-headline">
          Market Prices
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Stay updated on current mandi prices for your produce across major markets in India.
        </p>
      </div>

      {/* Top movers */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {topMovers.map((item) => (
          <Card key={item.commodity + item.market} className="bg-card">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{item.commodity}</p>
                  <p className="text-xs text-muted-foreground">{item.market}</p>
                </div>
                <TrendIcon trend={item.trend} pct={item.changePercent} />
              </div>
              <div className="mt-2">
                <p className="text-xl font-bold">₹{item.modalPrice.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">per {item.unit}</p>
              </div>
              <p className={cn(
                "text-sm font-medium mt-1",
                item.trend === "up" && "text-green-400",
                item.trend === "down" && "text-red-400",
                item.trend === "stable" && "text-yellow-400"
              )}>
                {item.changePercent > 0 ? "+" : ""}{item.changePercent}% today
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* MSP Banner */}
      <Card className="bg-primary/5 border border-primary/20 mb-8">
        <CardContent className="p-4 flex flex-wrap gap-6 items-center justify-between">
          <div>
            <p className="font-semibold text-primary text-sm">📢 Government MSP Rates (2024-25)</p>
            <p className="text-xs text-muted-foreground mt-0.5">Minimum Support Price — sell at or above these rates.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {Object.entries(msps).map(([crop, price]) => (
              <div key={crop} className="flex items-center gap-1 text-xs bg-muted/40 rounded px-2 py-1">
                <span className="font-medium">{crop}:</span>
                <span className="text-primary font-semibold">₹{price}/qtl</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Filters + table */}
      <Card className="bg-card">
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <CardTitle>All Market Prices</CardTitle>
              <CardDescription>
                Data from major mandis across India. Last updated: {lastRefreshed.toLocaleTimeString()}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search commodity or market..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 w-56"
                />
              </div>
              <Button variant="outline" size="icon" onClick={refresh} disabled={refreshing}>
                <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-muted-foreground text-xs border-b border-border">
                  <th className="text-left pb-3 font-medium">Commodity</th>
                  <th className="text-left pb-3 font-medium">Market</th>
                  <th className="text-right pb-3 font-medium">Min ₹</th>
                  <th className="text-right pb-3 font-medium">Max ₹</th>
                  <th className="text-right pb-3 font-medium">Modal ₹</th>
                  <th className="text-right pb-3 font-medium">MSP ₹</th>
                  <th className="text-center pb-3 font-medium">Trend</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item, i) => {
                  const msp = msps[item.commodity];
                  const aboveMSP = msp ? item.modalPrice >= msp : null;
                  return (
                    <tr key={i} className="border-b border-border/40 hover:bg-muted/20 transition-colors">
                      <td className="py-3">
                        <div>
                          <p className="font-medium">{item.commodity}</p>
                          <p className="text-xs text-muted-foreground">{item.variety}</p>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-1 text-muted-foreground text-xs">
                          <MapPin className="h-3 w-3" />
                          <span>{item.market}, {item.state}</span>
                        </div>
                      </td>
                      <td className="py-3 text-right text-muted-foreground">₹{item.minPrice.toLocaleString()}</td>
                      <td className="py-3 text-right text-muted-foreground">₹{item.maxPrice.toLocaleString()}</td>
                      <td className="py-3 text-right font-semibold">₹{item.modalPrice.toLocaleString()}</td>
                      <td className="py-3 text-right">
                        {msp ? (
                          <span className={cn("text-xs font-medium", aboveMSP ? "text-green-400" : "text-red-400")}>
                            ₹{msp} {aboveMSP ? "✓" : "↓"}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <TrendIcon trend={item.trend} pct={item.changePercent} />
                          <span className={cn(
                            "text-xs",
                            item.trend === "up" && "text-green-400",
                            item.trend === "down" && "text-red-400",
                            item.trend === "stable" && "text-yellow-400"
                          )}>
                            {item.changePercent > 0 ? "+" : ""}{item.changePercent}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <p className="text-center text-muted-foreground py-8 text-sm">No results found for "{search}".</p>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            * Prices are indicative. For live data, connect to the{" "}
            <a href="https://data.gov.in/resource/current-daily-price-various-commodities-various-markets-mandi" target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2">Agmarknet API (data.gov.in)</a>.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
