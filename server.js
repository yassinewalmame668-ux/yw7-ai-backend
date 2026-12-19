const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("YW7 AI Backend is running!");
});

app.get("/api/search", async (req, res) => {
  const q = String(req.query.q || "").trim();
  if (!q) return res.status(400).json({ error: "خاصك تدخل سؤال." });

  try {
    const response = await fetch("https://api.firecrawl.dev/v2/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: q, limit: 8, sources: ["web"] })
    });

    const payload = await response.json();
    if (!response.ok) {
      return res.status(502).json({ error: "خدمة البحث غير متاحة دابا." });
    }

    const items = (payload.data?.web || []).map(item => ({
      title: item.title || "نتيجة بلا عنوان",
      link: item.url,
      snippet: item.description || ""
    })).filter(item => item.link);

    res.json({ items });
  } catch (error) {
    res.status(502).json({ error: "وقع مشكل فالبحث." });
  }
});

app.listen(PORT, () => console.log("YW7 AI Backend running"));
