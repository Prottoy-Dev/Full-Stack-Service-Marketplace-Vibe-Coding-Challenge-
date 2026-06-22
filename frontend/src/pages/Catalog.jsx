import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";

export function Catalog() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getCategories().then((d) => setCategories(d.categories));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (category) params.category = category;
    api.getServices(params).then((d) => {
      setServices(d.services);
      setLoading(false);
    });
  }, [search, category]);

  return (
    <div>
      <h2>Browse services</h2>
      <div className="filters-row">
        <input
          placeholder="Search services..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : services.length === 0 ? (
        <p className="muted">No services match your search.</p>
      ) : (
        <div className="grid">
          {services.map((s) => (
            <div className="service-card" key={s.id}>
              <span className="category-tag">{s.category}</span>
              <h3>{s.title}</h3>
              <p className="muted">{s.description}</p>
              <p className="vendor-name">by {s.vendor_name}</p>
              <div className="card-footer">
                <span className="price">৳{s.price}</span>
                <Link to={`/checkout/${s.id}`} className="btn-link">Book now</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
