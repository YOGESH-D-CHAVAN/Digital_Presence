# Full-Stack Web Application (Next.js + Node.js + Tailwind CSS)

A full-stack web application starter with **Next.js (App Router)** for the frontend, **Node.js + Express (TypeScript)** for the backend, and **Tailwind CSS** for modern UI design.

---

## 🏗️ Architecture & Folder Structure

```
Bhalerao_sir/
├── package.json               # Root scripts to orchestrate client & server
├── .gitignore                 # Top-level gitignore
├── README.md                  # Project documentation
│
├── client/                    # Frontend (Next.js 16 + React 19 + Tailwind CSS)
│   ├── src/
│   │   ├── app/               # Next.js App Router (pages, layout, globals.css)
│   │   ├── components/
│   │   │   ├── ui/            # Reusable UI components (Button, Card, Badge)
│   │   │   └── layout/        # Layout elements (Navbar, Footer)
│   │   ├── lib/               # Utilities & API service layer (api.ts, utils.ts)
│   │   └── types/             # Shared TypeScript types & interfaces
│   ├── public/                # Static assets (images, icons)
│   ├── .env.local             # Frontend environment variables
│   ├── next.config.ts         # Next.js configuration
│   ├── tsconfig.json          # TypeScript config for client
│   └── package.json           # Frontend dependencies
│
└── server/                    # Backend (Node.js + Express + TypeScript)
    ├── src/
    │   ├── config/            # App and environment configurations
    │   ├── controllers/       # Route handlers / controllers
    │   ├── middleware/        # Error handling, logging, not found middlewares
    │   ├── models/            # Data models and interfaces
    │   ├── routes/            # Express API routes
    │   ├── services/          # Business logic separation layer
    │   ├── utils/             # Helper utilities (ApiResponse, ApiError)
    │   ├── app.ts             # Express application setup
    │   └── index.ts           # Server entry point & graceful shutdown
    ├── .env                   # Backend environment variables
    ├── tsconfig.json          # TypeScript config for server
    └── package.json           # Backend dependencies
```

---

## 🚀 Quick Start

### 1. Install Dependencies

You can install all dependencies for both client and server:

```bash
# In the root directory
npm run install:all
```

Or individually:

```bash
# In client/
cd client && npm install

# In server/
cd ../server && npm install
```

---

### 2. Configure Environment Variables

- **Frontend (`client/.env.local`)**:
  ```env
  NEXT_PUBLIC_API_URL=http://localhost:5000/api
  ```

- **Backend (`server/.env`)**:
  ```env
  PORT=5000
  NODE_ENV=development
  CLIENT_URL=http://localhost:3000
  ```

---

### 3. Run Development Servers

Run both servers concurrently from the root:
```bash
npm run dev
```

Or run them individually in separate terminal tabs:

- **Frontend (Next.js)**:
  ```bash
  npm run dev:client
  # Available on http://localhost:3000
  ```

- **Backend (Node.js/Express)**:
  ```bash
  npm run dev:server
  # Available on http://localhost:5000
  ```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Backend healthcheck and uptime |
| `GET` | `/api/items` | Retrieve items list |
| `GET` | `/api/items/:id` | Retrieve single item by ID |
| `POST` | `/api/items` | Create new item (`{ "title": "...", "description": "..." }`) |

---

## 🎨 Styling with Tailwind CSS

Tailwind CSS is configured in `client/src/app/globals.css`. You can use standard utility classes directly in any React component in `client/src/`. Reusable UI components with Tailwind are located in `client/src/components/ui/`.
