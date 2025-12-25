import React from "react";

export default function ArticleCard({ article, onSelect }) {
  return (
    <div className="card">
      <div className="badge">{article.version}</div>
      <h3>{article.title}</h3>
      <p>
        {article.content?.slice(0, 180)}
        {article.content?.length > 180 ? "…" : ""}
      </p>
      <footer>
        <small>
          Updated:{" "}
          {new Date(article.updated_at || Date.now()).toLocaleDateString()}
        </small>
        <button className="button" onClick={() => onSelect(article)}>
          View
        </button>
      </footer>
    </div>
  );
}
