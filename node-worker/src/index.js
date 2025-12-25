import "dotenv/config";
import axios from "axios";
import cheerio from "cheerio";
import { chromium } from "playwright";
import { GoogleGenerativeAI } from "@google/generative-ai";

const apiBase = process.env.API_BASE_URL || "http://localhost:8000/api";
const geminiKey = process.env.GEMINI_API_KEY;

if (!geminiKey) {
  console.error("Missing GEMINI_API_KEY");
  process.exit(1);
}

async function getLatestArticle() {
  const { data } = await axios.get(`${apiBase}/articles`, {
    params: { per_page: 1 },
  });
  const article = data.data ? data.data[0] : data[0];
  if (!article) throw new Error("No articles found");
  return article;
}

async function googleSearch(title, maxLinks = 2) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
  });
  await page.goto("https://www.google.com");
  await page.fill('input[name="q"]', title);
  await page.keyboard.press("Enter");
  await page.waitForSelector("a h3");
  const results = await page.$$eval("a h3", (nodes) =>
    nodes.map((n) => n.parentElement.href)
  );
  await browser.close();

  const filtered = [];
  for (const link of results) {
    if (!link) continue;
    const lower = link.toLowerCase();
    if (lower.includes("beyondchats.com")) continue;
    if (!lower.startsWith("http")) continue;
    filtered.push(link);
    if (filtered.length >= maxLinks) break;
  }
  return filtered;
}

async function scrapeArticle(url) {
  const { data: html } = await axios.get(url, {
    headers: { "User-Agent": "Mozilla/5.0" },
  });
  const $ = cheerio.load(html);
  let title = $("h1").first().text().trim();
  if (!title) title = $("title").text().trim();
  const paragraphs = [];
  $("p").each((_, el) => {
    const text = $(el).text().trim();
    if (text.length > 60) paragraphs.push(text);
  });
  return { url, title, content: paragraphs.join("\n\n") };
}

async function rewriteWithGemini(original, references) {
  const genAI = new GoogleGenerativeAI(geminiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `You are rewriting an article for BeyondChats.\n\nOriginal article title: ${
    original.title
  }\nOriginal content:\n${original.content}\n\nReference articles:\n${references
    .map(
      (ref, idx) =>
        `Ref ${idx + 1} (${ref.url}): ${ref.content.substring(0, 1200)}`
    )
    .join(
      "\n\n"
    )}\n\nRewrite the article to be closer in tone/format to the reference articles while keeping factual consistency. Keep markdown-friendly paragraphs. Add a short intro, structured subheadings, and conclude with a summary. Preserve key ideas from the original. Provide a References section with the reference URLs. Output only the rewritten article body.`;

  const { response } = await model.generateContent(prompt);
  const text = response.text();

  return `${text}\n\nReferences:\n${references
    .map((r) => `- ${r.url}`)
    .join("\n")}`;
}

async function publishArticle(original, newContent, references) {
  const payload = {
    title: `${original.title} (Updated)`,
    slug: `${original.slug || original.id}-updated`,
    content: newContent,
    source_url: original.source_url,
    references: references.map((r) => ({ url: r.url, title: r.title })),
    version: "updated",
  };
  const { data } = await axios.post(`${apiBase}/articles`, payload);
  return data;
}

async function run() {
  try {
    console.log("Fetching latest article...");
    const article = await getLatestArticle();

    console.log("Searching Google...");
    const links = await googleSearch(article.title, 2);
    console.log("Top links:", links);

    console.log("Scraping reference articles...");
    const refs = [];
    for (const link of links) {
      try {
        const ref = await scrapeArticle(link);
        refs.push(ref);
      } catch (err) {
        console.warn("Failed to scrape", link, err.message);
      }
    }

    if (refs.length === 0) throw new Error("No references scraped");

    console.log("Rewriting with Gemini...");
    const rewritten = await rewriteWithGemini(article, refs);

    console.log("Publishing updated article...");
    const saved = await publishArticle(article, rewritten, refs);
    console.log("Done. New article id:", saved.id);
  } catch (err) {
    console.error("Worker failed:", err.message);
    process.exit(1);
  }
}

run();
