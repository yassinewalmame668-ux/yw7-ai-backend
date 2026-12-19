// YW7 AI - Firecrawl web search backend (keyless starter)
// Keyless access is rate-limited. Provider keys, if added later, belong on the server.
const express = require("express");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/search", async (req, res) => {
  const q = String(req.query.q || "").trim();
  if (!q) return res.status(400).json({ error: "خاصك تدخل سؤال." });
  if (q.length > 400) return res.status(400).json({ error: "السؤال طويل بزاف." });

  try {
    const response = await fetch("https://api.firecrawl.dev/v2/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: q, limit: 8, sources: ["web"] })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload.success === false) {
      console.error("Firecrawl error:", response.status, payload);
      return res.status(response.status === 429 ? 429 : 502).json({
        error: response.status === 429
          ? "وصلنا للحد المؤقت ديال البحث المجاني. جرّب من بعد."
          : "خدمة البحث ما قبلاتش الطلب. جرّب من بعد."
      });
    }
    const items = (payload.data?.web || []).map(item => ({
      title: item.title || "نتيجة بلا عنوان",
      link: item.url,
      snippet: item.description || ""
    })).filter(item => item.link);
    res.json({ items });
  } catch (error) {
    console.error("Search request failed:", error.message);
    res.status(502).json({ error: "وقع مشكل فالإنترنت أو الاتصال بخدمة البحث." });
  }
});

app.listen(PORT, () => console.log(`YW7 AI is running at http://localhost:${PORT}`));
