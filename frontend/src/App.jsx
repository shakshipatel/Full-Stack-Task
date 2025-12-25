import React, { useEffect, useState } from "react";
import { fetchArticles } from "./api";
import ArticleCard from "./components/ArticleCard.jsx";

function Modal({ article, onClose }) {
  if (!article) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div className="badge">{article.version}</div>
            <h2>{article.title}</h2>
          </div>
          <button className="button" onClick={onClose}>
            Close
          </button>
        </header>
        <div
          style={{ whiteSpace: "pre-line", color: "#1f2937", lineHeight: 1.6 }}
        >
          {article.content}
        </div>
        {article.references?.length ? (
          <div className="references">
            <strong>References</strong>
            <ul>
              {article.references.map((ref, idx) => (
                <li key={idx}>
                  <a href={ref.url} target="_blank" rel="noreferrer">
                    {ref.title || ref.url}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function App() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetchArticles()
      .then(setArticles)
      .catch(() => setError("Failed to load articles"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="app">
      <div className="header">
        <div>
          <p style={{ letterSpacing: "0.08em", color: "#64748b", margin: 0 }}>
            BEYONDCHATS • ARTICLES
          </p>
          <h1 style={{ margin: "6px 0 0" }}>Original & Updated Articles</h1>
        </div>
        <div style={{ color: "#64748b", fontWeight: 600 }}>
          by Shakshi Patel
        </div>
      </div>

      {loading && <p>Loading…</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <div className="grid">
        {articles.map((article) => (
          <ArticleCard
            key={article.id}
            article={article}
            onSelect={setSelected}
          />
        ))}
      </div>

      <Modal article={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
