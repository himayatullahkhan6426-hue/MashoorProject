import { useEffect, useState } from "react";
import { MapPin, Search as SearchIcon, Store, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import db from "../database/localDb";
import "./Search.css";

async function searchLocalData(query) {
  const [shops, areas] = await Promise.all([
    db.shops.toArray(),
    db.areas.toArray(),
  ]);
  const text = query.toLowerCase();

  const shopResults = shops
    .filter((shop) => shop.is_active !== false)
    .filter((shop) => [shop.shop_name, shop.owner_name, shop.phone, shop.address]
      .filter(Boolean).join(" ").toLowerCase().includes(text))
    .map((shop) => ({
      id: shop.id,
      type: "shop",
      title: shop.shop_name,
      description: shop.owner_name || shop.area_name || "Registered shop",
    }));

  const areaResults = areas
    .filter((area) => area.is_active !== false)
    .filter((area) => [area.name, area.area_type, area.district]
      .filter(Boolean).join(" ").toLowerCase().includes(text))
    .map((area) => ({
      id: area.id,
      type: "area",
      title: area.name,
      description: [area.area_type, area.district].filter(Boolean).join(" • ") || "Registered area",
    }));

  return [...shopResults, ...areaResults].slice(0, 20);
}

export default function Search() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const text = query.trim();
    if (text.length < 2) {
      setResults([]);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      const nextResults = await searchLocalData(text);
      if (!cancelled) setResults(nextResults);
      if (!cancelled) setLoading(false);
    }, 200);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  function openResult(item) {
    navigate(item.type === "shop" ? `/area/${item.id}` : `/areas/${item.id}/shops`);
  }

  return (
    <section className="search-page">
      <div className="search-page-header">
        <SearchIcon size={25} />
        <div>
          <h1>Search</h1>
          <p>Find shops and areas quickly.</p>
        </div>
      </div>

      <div className="search-page-input">
        <SearchIcon size={20} />
        <input
          autoFocus
          type="search"
          placeholder="Search shop, owner, phone, area..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search"><X size={18} /></button>}
      </div>

      {query.trim().length < 2 ? (
        <p className="search-page-message">Enter at least 2 characters to search.</p>
      ) : loading ? (
        <p className="search-page-message">Searching...</p>
      ) : results.length === 0 ? (
        <p className="search-page-message">No matching shops or areas found.</p>
      ) : (
        <div className="search-page-results">
          {results.map((item) => {
            const Icon = item.type === "shop" ? Store : MapPin;
            return <button type="button" key={`${item.type}-${item.id}`} onClick={() => openResult(item)}>
              <Icon size={20} />
              <span><strong>{item.title}</strong><small>{item.description}</small></span>
              <em>{item.type}</em>
            </button>;
          })}
        </div>
      )}
    </section>
  );
}
