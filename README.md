<div align="center">

# The News Dragon — Server (REST API)

**A lightweight, security-hardened Express 5 REST API powering The News Dragon news portal — featuring search, filtering, sorting, bounded pagination, deduplicated trending headlines, and automated Vercel deployments.**

[![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?style=flat-square&logo=node.js&logoColor=fff)](https://nodejs.org/)
[![Express 5](https://img.shields.io/badge/Express-5.3-000000?style=flat-square&logo=express&logoColor=fff)](https://expressjs.com/)
[![CORS](https://img.shields.io/badge/CORS-enabled-0d6efd?style=flat-square)](https://github.com/expressjs/cors)
[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?style=flat-square&logo=vercel&logoColor=fff)](https://the-news-dragon-server-kamru1i.vercel.app/)
[![Security Audit](https://img.shields.io/badge/npm%20audit-0%20vulnerabilities-success?style=flat-square)](./package.json)

**[Live API](https://the-news-dragon-server-kamru1i.vercel.app/)** · **[Live Frontend App](https://the-news-dragon-fad1b.web.app/)** · **[Client Repository](https://github.com/kamru1i/the-news-dragon-client)**

</div>

---

> **Quick Check for Clients & Hiring Teams (1-click browser JSON responses):**
> - Health check: [`GET /`](https://the-news-dragon-server-kamru1i.vercel.app/)
> - All 8 categories: [`GET /categories`](https://the-news-dragon-server-kamru1i.vercel.app/categories)
> - Deduplicated trending ticker feed: [`GET /news/trending?limit=5`](https://the-news-dragon-server-kamru1i.vercel.app/news/trending?limit=5)
> - Sorted & paginated news: [`GET /categories/0?sort=views&page=1&limit=6`](https://the-news-dragon-server-kamru1i.vercel.app/categories/0?sort=views&page=1&limit=6)
> - Live keyword search: [`GET /news?q=biden`](https://the-news-dragon-server-kamru1i.vercel.app/news?q=biden)

---

## Table of Contents

- [Project Overview](#project-overview)
- [System Architecture](#system-architecture)
- [API Endpoints](#api-endpoints)
- [Query Parameters](#query-parameters)
- [Example Responses](#example-responses)
- [Security & Engineering Highlights](#security--engineering-highlights)
- [Project Structure](#project-structure)
- [Local Development Setup](#local-development-setup)
- [Deployment](#deployment)
- [Author](#author)

---

## Project Overview

**The News Dragon — Server** is the companion REST API backend for **[The News Dragon](https://github.com/kamru1i/the-news-dragon-client)**, a full-stack news portal test and portfolio project.

Built with **Node.js** and **Express 5**, this service demonstrates clean API endpoint design, safe query-parameter handling (case-insensitive search, flag filtering, multi-mode sorting, bounded pagination), structured JSON error responses (`400` / `404`), standard HTTP security headers, and zero-config serverless deployment on **Vercel**.

---

## System Architecture

```mermaid
flowchart LR
    U["Reader / Reviewer Browser"] --> FH["Firebase Hosting CDN\n(the-news-dragon-client)"]
    FH -->|"REST JSON (CORS enabled)"| VA["Vercel Serverless API\n(Express 5 — the-news-dragon-server)"]
    VA --> DS["Static JSON Dataset\n(8 categories · 26 articles)"]
    GH1["GitHub: client (main)"] -->|"GitHub Actions CI/CD"| FH
    GH2["GitHub: server (main)"] -->|"Vercel Git Integration"| VA
```

---

## API Endpoints

| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Health check returning `"Dragon is running"` | `200` |
| `GET` | `/categories` | Returns all `8` news categories | `200` |
| `GET` | `/categories/:id` | Returns articles in category `:id` (`0` = all); supports query params below | `200`, `400` |
| `GET` | `/news` | Returns all `26` articles; supports optional `category` and query params below | `200`, `400` |
| `GET` | `/news/trending` | Returns **title-deduplicated** trending articles (`is_trending === true`); optional `?limit=` (`1–50`) | `200` |
| `GET` | `/news/:id` | Returns a single news article by `_id` | `200`, `404` |

> **Backward Compatibility:** When `page` and `limit` are omitted on `/news` or `/categories/:id`, the API returns a plain JSON array so legacy consumers continue working unchanged. When either is supplied, it returns a paginated `{ data, pagination }` envelope.

---

## Query Parameters

Supported on both `GET /news` and `GET /categories/:id`:

| Parameter | Type / Allowed Values | Default | Description |
| :--- | :--- | :--- | :--- |
| `q` | `string` | `""` | Case-insensitive substring search across `title`, `details`, and `author.name` |
| `category` | `integer >= 0` | — | *(`GET /news` only)* Filter by category ID (`0` returns all categories; invalid ID returns `400`) |
| `trending` | `"true"` | — | Filter to articles where `others_info.is_trending` is `true` |
| `pick` | `"true"` | — | Filter to articles where `others_info.is_todays_pick` is `true` |
| `sort` | `views` \| `rating` \| `latest` | Default dataset order | Sort descending by `total_view`, `rating.number`, or `author.published_date` (null-safe) |
| `page` | `integer >= 1` | `1` | Enables paginated response envelope and selects the target page (clamped to `totalPages`) |
| `limit` | `integer (1–50)` | `6` *(when `page` is set)* | Items per page, hard-capped at `50` to prevent oversized payloads |

---

## Example Responses

### `GET /categories/0?sort=views&page=1&limit=6` (`200 OK`)
```json
{
  "data": [
    {
      "_id": "f0e1d2c3b4a5...",
      "category_id": "1",
      "title": "Sample High-Traffic Headline",
      "total_view": 1870,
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

### `GET /categories` (`200 OK`)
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

### `GET /categories/invalid` (`400 Bad Request`)
```json
{
  "error": "Invalid category id"
}
```

### `GET /news/nonexistent` (`404 Not Found`)
```json
{
  "error": "News not found"
}
```

---

## Security & Engineering Highlights

- **HTTP Hardening:**
  - `x-powered-by` header disabled to avoid framework fingerprinting
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
- **Input Validation & Resilience:**
  - Strict integer checks on category route & query parameters (`Number.isInteger(id) && id >= 0`)
  - Bounded pagination limits (`1–50`) and safe page clamping
  - Null-safe sorting and filtering across incomplete dataset records (`total_view: null`, `author.name: null`, `published_date: null`)
  - Title-level deduplication in `GET /news/trending` so cross-posted articles never repeat in the client ticker
  - Clean `module.exports = app` with `require.main === module` listen guard for seamless local runs, automated smoke tests, and Vercel serverless execution
- **Dependency Health:** **`0 vulnerabilities`** (`npm audit` clean on `express@^5.3.0` and `cors@^2.8.6`)

---

## Project Structure

```text
the-news-dragon-server/
├── Data/
│   ├── categories.json   # News category definitions (8 categories)
│   └── news.json         # Curated sample news articles dataset (26 articles)
├── index.js              # Express 5 app, security headers, query engine & routes
├── package.json          # Dependencies and start script
└── vercel.json           # Vercel serverless routing config (@vercel/node)
```

---

## Local Development Setup

### Prerequisites
- [Node.js](https://nodejs.org/) v18+ (recommended: Node.js 22+)
- npm

### Steps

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
   Runs on `http://localhost:5000` by default (override via the `PORT` environment variable).

4. **Smoke-test the endpoints:**
   ```bash
   curl http://localhost:5000/categories
   curl "http://localhost:5000/news/trending?limit=5"
   curl "http://localhost:5000/categories/0?q=biden&sort=views&page=1&limit=6"
   ```

---

## Deployment

This repository is linked directly to **Vercel** via GitHub integration (`Node.js 22.x`, Fluid Compute). Every push to `main` automatically builds and deploys the updated Express 5 serverless function to production:

- **Primary Production URL:** https://the-news-dragon-server-kamru1i.vercel.app/
- **Legacy Alias (redirected to same deployment):** https://the-news-dragon-server-kamrulislam2.vercel.app/

---

## Author

**Kamrul Islam** — Full-Stack Web Developer
- GitHub: [@kamru1i](https://github.com/kamru1i)
- Live API: [the-news-dragon-server-kamru1i.vercel.app](https://the-news-dragon-server-kamru1i.vercel.app/)
- Companion Frontend Repo: [the-news-dragon-client](https://github.com/kamru1i/the-news-dragon-client)
