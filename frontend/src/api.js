import axios from "axios";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export async function fetchArticles() {
  const { data } = await axios.get(`${API_BASE}/articles`);
  return data.data ? data.data : data;
}

export async function fetchArticle(id) {
  const { data } = await axios.get(`${API_BASE}/articles/${id}`);
  return data;
}
