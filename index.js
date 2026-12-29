const express = require("express");
const cors = require("cors");

const app = express();
const port = process.env.PORT || 5000;

const categories = require("./Data/categories.json");
const news = require("./Data/news.json");

app.disable("x-powered-by");

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

app.use(cors());

app.get("/", (req, res) => {
  res.send("Dragon is running");
});

app.get("/categories", (req, res) => {
  res.json(categories);
});

app.get("/news", (req, res) => {
  res.json(news);
});

app.get("/news/:id", (req, res) => {
  const { id } = req.params;
  const selectedNews = news.find((n) => n._id === id);

  if (!selectedNews) {
    return res.status(404).json({ error: "News not found" });
  }

  return res.json(selectedNews);
});

app.get("/categories/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 0) {
    return res.status(400).json({ error: "Invalid category id" });
  }

  if (id === 0) {
    return res.json(news);
  }

  const categoryNews = news.filter((n) => Number(n.category_id) === id);
  return res.json(categoryNews);
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Dragon API is running on port: ${port}`);
  });
}

module.exports = app;
