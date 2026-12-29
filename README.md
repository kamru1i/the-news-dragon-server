# The News Dragon — Server (REST API)

**The News Dragon — Server** is the companion Node.js and Express REST API backend for **The News Dragon**, a news portal test and practice project built to demonstrate full-stack React + Express architecture, queryable REST API design, client-server integration, and automated cloud deployment.

This service exposes read-only JSON endpoints for news categories, trending headlines, and curated sample news articles with search, filtering, sorting, and pagination consumed by [the-news-dragon-client](https://github.com/kamru1i/the-news-dragon-client).

---

## Live Links & Repositories

- **Live API Base URL (Vercel):** https://the-news-dragon-server-kamru1i.vercel.app/
- **Live Client App (Firebase Hosting):** https://the-news-dragon-fad1b.web.app/
- **Client Repository:** https://github.com/kamru1i/the-news-dragon-client

---

## API Endpoints

| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Health check (`"Dragon is running"`) | `200` |
| `GET` | `/categories` | Returns all 8 news categories | `200` |
| `GET` | `/categories/:id` | Returns news articles in category `:id` (`0` returns all); supports query params below | `200`, `400` |
| `GET` | `/news` | Returns all 26 news articles; supports optional `category` and query params below | `200`, `400` |
| `GET` | `/news/trending` | Returns trending articles (`is_trending === true`); supports optional `?limit=` (1–50) | `200` |
| `GET` | `/news/:id` | Returns a single news article by `_id` | `200`, `404` |

### Query Parameters (`GET /news` & `GET /categories/:id`)

| Parameter | Type / Values | Description |
| :--- | :--- | :--- |
| `q` | `string` | Case-insensitive search across article `title`, `details`, and `author.name` |
| `category` | `integer >= 0` | (`GET /news` only) Filter by category ID (`0` returns all categories) |
| `trending` | `"true"` | Filter to articles where `others_info.is_trending` is `true` |
| `pick` | `"true"` | Filter to articles where `others_info.is_todays_pick` is `true` |
| `sort` | `views` \| `rating` \| `latest` | Sort descending by view count, rating score, or publication date |
| `page` | `integer >= 1` | Enables paginated response envelope (`{ data, pagination }`) |
| `limit` | `integer (1–50)` | Items per page (default `6` when `page` is supplied) |

> Without `page` or `limit`, endpoints return a plain JSON array for backward compatibility.

### Example Responses

#### `GET /categories/0?sort=views&page=1&limit=6`
```json
{
  "data": [
    {
      "_id": "0282e0e58a5c404fbd15261f11c2ab6a",
      "category_id": "1",
      "title": "Biden Pledges Nearly $3 Billion To Ukraine In Largest U.S. Military Aid Package Yet",
      "total_view": 488,
      "rating": { "number": 4.5, "badge": "Excellent" },
      "others_info": { "is_todays_pick": false, "is_trending": true }
    }
  ],
  "pagination": {
    "total": 26,
    "page": 1,
    "limit": 6,
    "totalPages": 5
  }
}
```

#### `GET /categories`
```json
[
  { "id": "0", "name": "All News" },
  { "id": "1", "name": "Breaking News" },
  { "id": "2", "name": "Regular News" },
  { "id": "3", "name": "International News" },
  { "id": "4", "name": "Sports" },
  { "id": "5", "name": "Entertainment" },
  { "id": "6", "name": "Culture" },
  { "id": "7", "name": "Arts" }
]
```

#### `GET /news/:id` (Not Found — `404`)
```json
{
  "error": "News not found"
}
```

#### `GET /categories/:id` (Invalid Category ID — `400`)
```json
{
  "error": "Invalid category id"
}
```

---

## Tech Stack & Security

- **Runtime & Framework:** Node.js, Express 5 (`express`), CORS (`cors`)
- **Data Store:** Structured static JSON datasets (`Data/categories.json`, `Data/news.json`)
- **Security Hardening:**
  - `x-powered-by` header disabled
  - Standard HTTP security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`)
  - Strict integer validation on category IDs, bounded pagination limits (`1–50`), and structured `400`/`404` JSON responses
- **Hosting & CI/CD:** Deployed on **Vercel** (`vercel.json` with `@vercel/node`) with automatic Git deployments on every push to `main`.

---

## Project Structure

```text
the-news-dragon-server/
├── Data/
│   ├── categories.json   # News category list (8 categories)
│   └── news.json         # Sample news articles dataset (26 articles)
├── index.js              # Express 5 application, filters & route handlers
├── package.json          # Dependencies and start script
└── vercel.json           # Vercel serverless routing configuration
```

---

## Local Development Setup

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher (recommended: Node.js 22+)
- npm

### Installation & Running Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/kamru1i/the-news-dragon-server.git
   cd the-news-dragon-server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```
   By default, the API runs on `http://localhost:5000` (override with the `PORT` environment variable).

4. **Test endpoints:**
   ```bash
   curl http://localhost:5000/categories
   curl "http://localhost:5000/news/trending?limit=5"
   curl "http://localhost:5000/categories/0?q=biden&sort=views&page=1&limit=6"
   ```

---

## Deployment

This repository is linked directly to **Vercel** via GitHub integration. Pushing changes to the `main` branch automatically builds and deploys the updated Express serverless function to production:

- **Production API:** https://the-news-dragon-server-kamru1i.vercel.app/
