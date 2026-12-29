# The News Dragon — Server (REST API)

**The News Dragon — Server** is the companion Node.js and Express REST API backend for **The News Dragon**, a news portal test and practice project built to demonstrate full-stack React + Express architecture, client-server integration, and automated cloud deployment.

This service exposes read-only JSON endpoints for news categories and curated sample news articles consumed by [the-news-dragon-client](https://github.com/kamru1i/the-news-dragon-client).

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
| `GET` | `/categories/:id` | Returns news articles in category `:id` (`0` returns all articles) | `200`, `400` |
| `GET` | `/news` | Returns all 26 news articles | `200` |
| `GET` | `/news/:id` | Returns a single news article by `_id` | `200`, `404` |

### Example Responses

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
  - Strict integer validation on `/categories/:id` and structured `400`/`404` JSON responses
- **Hosting & CI/CD:** Deployed on **Vercel** (`vercel.json` with `@vercel/node`) with automatic Git deployments on every push to `main`.

---

## Project Structure

```text
the-news-dragon-server/
├── Data/
│   ├── categories.json   # News category list (8 categories)
│   └── news.json         # Sample news articles dataset (26 articles)
├── index.js              # Express 5 application & route handlers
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

4. **Test an endpoint:**
   ```bash
   curl http://localhost:5000/categories
   ```

---

## Deployment

This repository is linked directly to **Vercel** via GitHub integration. Pushing changes to the `main` branch automatically builds and deploys the updated Express serverless function to production:

- **Production API:** https://the-news-dragon-server-kamru1i.vercel.app/
