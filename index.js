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

function filterSortPaginate(items, query = {}) {
  let result = items.slice();

  const search =
    typeof query.q === "string" ? query.q.trim().toLowerCase() : "";
  if (search) {
    result = result.filter((item) => {
      const title = (item.title || "").toLowerCase();
      const details = (item.details || "").toLowerCase();
      const authorName = (item.author?.name || "").toLowerCase();
      return (
        title.includes(search) ||
        details.includes(search) ||
        authorName.includes(search)
      );
    });
  }

  if (query.trending === "true") {
    result = result.filter((item) => Boolean(item.others_info?.is_trending));
  }

  if (query.pick === "true") {
    result = result.filter((item) => Boolean(item.others_info?.is_todays_pick));
  }

  const sort = typeof query.sort === "string" ? query.sort.toLowerCase() : "";
  if (sort === "views") {
    result.sort(
      (a, b) => (Number(b.total_view) || 0) - (Number(a.total_view) || 0)
    );
  } else if (sort === "rating") {
    result.sort(
      (a, b) =>
        (Number(b.rating?.number) || 0) - (Number(a.rating?.number) || 0)
    );
  } else if (sort === "latest") {
    result.sort((a, b) => {
      const timeA = Date.parse(a.author?.published_date || "") || 0;
      const timeB = Date.parse(b.author?.published_date || "") || 0;
      return timeB - timeA;
    });
  }

  if (query.page !== undefined || query.limit !== undefined) {
    const rawPage = Number.parseInt(query.page, 10);
    const rawLimit = Number.parseInt(query.limit, 10);
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
    const limit =
      Number.isFinite(rawLimit) && rawLimit >= 1
        ? Math.min(50, rawLimit)
        : 6;
    const total = result.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;
    const data = result.slice(start, start + limit);

    return {
      data,
      pagination: {
        total,
        page: safePage,
        limit,
        totalPages,
      },
    };
  }

  return result;
}

app.get("/", (req, res) => {
  res.send("Dragon is running");
});

app.get("/categories", (req, res) => {
  res.json(categories);
});

app.get("/news/trending", (req, res) => {
  const seenTitles = new Set();
  let trendingNews = news.filter((item) => {
    if (!item.others_info?.is_trending) return false;
    const key = (item.title || "").trim().toLowerCase();
    if (key && seenTitles.has(key)) return false;
    if (key) seenTitles.add(key);
    return true;
  });

  if (req.query.limit !== undefined) {
    const rawLimit = Number.parseInt(req.query.limit, 10);
    if (Number.isFinite(rawLimit) && rawLimit >= 1) {
      trendingNews = trendingNews.slice(0, Math.min(50, rawLimit));
    }
  }

  res.json(trendingNews);
});

app.get("/news", (req, res) => {
  let items = news;

  if (req.query.category !== undefined && req.query.category !== "") {
    const catId = Number(req.query.category);
    if (!Number.isInteger(catId) || catId < 0) {
      return res.status(400).json({ error: "Invalid category id" });
    }
    if (catId !== 0) {
      items = news.filter((n) => Number(n.category_id) === catId);
    }
  }

  return res.json(filterSortPaginate(items, req.query));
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

  const items =
    id === 0 ? news : news.filter((n) => Number(n.category_id) === id);

  return res.json(filterSortPaginate(items, req.query));
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Dragon API is running on port: ${port}`);
  });
}

module.exports = app;
