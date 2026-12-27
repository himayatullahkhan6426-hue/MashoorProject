
import {
  LayoutDashboard,
  MapPin,
  FileText,
  Sparkles,
  Search,
  Store,
  X,
  LoaderCircle,
} from "lucide-react";

import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import db from "../database/localDb";
import "./Sidebar.css";

const menuItems = [
  {
    name: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Add",
    path: "/areas",
    icon: MapPin,
  },
  {
    name: "Download Data",
    path: "/documents",
    icon: FileText,
  },
];

const resultTypes = {
  shop: { label: "Shop", icon: Store },
  area: { label: "Area", icon: MapPin },
};

async function searchLocalData(query) {
  const [shops, areas] = await Promise.all([
    db.shops.toArray(),
    db.areas.toArray(),
  ]);

  const search = query.toLowerCase();

  const shopResults = shops
    .filter((shop) => shop.is_active !== false)
    .filter((shop) =>
      [
        shop.shop_name,
        shop.owner_name,
        shop.phone,
        shop.whatsapp_number,
        shop.area_name,
        shop.address,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(search)
    )
    .map((shop) => ({
      id: shop.id,
      type: "shop",
      title: shop.shop_name,
      description:
        shop.owner_name || shop.area_name || "Registered shop",
    }));

  const areaResults = areas
    .filter((area) => area.is_active !== false)
    .filter((area) =>
      [area.name, area.area_type, area.district]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(search)
    )
    .map((area) => ({
      id: area.id,
      type: "area",
      title: area.name,
      description:
        [area.area_type, area.district]
          .filter(Boolean)
          .join(" • ") || "Registered area",
    }));

  return [...shopResults, ...areaResults].slice(0, 20);
}

export default function Sidebar() {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    const query = searchText.trim();

    if (query.length < 2) {
      setResults([]);
      setSearching(false);
      setSearchError("");
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        setSearching(true);
        setSearchError("");
        const localResults = await searchLocalData(query);

        if (!cancelled) {
          setResults(localResults);
          setShowResults(true);
        }
      } catch (error) {
        console.error("Local search error:", error);

        if (!cancelled) {
          setResults([]);
          setSearchError("Unable to search local data.");
        }
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchText]);

  function openResult(item) {
    setShowResults(false);
    setSearchText("");
    setResults([]);
    navigate(
      item.type === "shop"
        ? `/area/${encodeURIComponent(item.id)}`
        : `/areas/${encodeURIComponent(item.id)}/shops`
    );
  }

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Sparkles size={25} />
        </div>

        <div>
          <h2>Miss Noori</h2>
          <span>Business Management</span>
        </div>
      </div>

      <div className="sidebar-search-wrapper">
        <div className="sidebar-search-box">
          <Search size={17} />
          <input
            type="search"
            placeholder="Search shops, areas..."
            value={searchText}
            onChange={(event) => {
              setSearchText(event.target.value);
              setShowResults(true);
            }}
            onFocus={() => {
              if (searchText.trim().length >= 2) setShowResults(true);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") setShowResults(false);
              if (event.key === "Enter" && results.length > 0) {
                openResult(results[0]);
              }
            }}
          />

          {searching && <LoaderCircle className="sidebar-search-spinner" size={16} />}

          {searchText && (
            <button
              type="button"
              className="sidebar-search-clear"
              onClick={() => {
                setSearchText("");
                setResults([]);
                setShowResults(false);
              }}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {showResults && searchText.trim().length >= 2 && (
          <div className="sidebar-search-results">
            {searching && results.length === 0 && (
              <div className="sidebar-search-message">Searching...</div>
            )}
            {!searching && searchError && (
              <div className="sidebar-search-message sidebar-search-error">
                {searchError}
              </div>
            )}
            {!searching && !searchError && results.length === 0 && (
              <div className="sidebar-search-message">No results found.</div>
            )}
            {results.map((item) => {
              const config = resultTypes[item.type];
              const ResultIcon = config.icon;

              return (
                <button
                  type="button"
                  className="sidebar-search-result"
                  key={`${item.type}-${item.id}`}
                  onClick={() => openResult(item)}
                >
                  <ResultIcon size={17} />
                  <span>
                    <strong>{item.title}</strong>
                    <small>{item.description}</small>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <p className="menu-label">MAIN MENU</p>

      <nav className="nav-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="business-card">
          <Sparkles size={20} />
          <p>Miss Noori</p>
          <span>Cosmetics Distribution</span>
        </div>
      </div>
    </aside>
  );
}
