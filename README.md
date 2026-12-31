# BikroyHub

A full-stack online marketplace and classified listings platform built with an Express v5 REST API, MongoDB Atlas, Better Auth (with Google OAuth), Stripe payments, and Vercel Serverless deployment.

## Overview

**BikroyHub** connects buyers and sellers in a single web experience where users can browse categories and active listings, manage orders and wishlists, apply for seller access, receive notifications, and interact with AI-assisted and media-upload workflows.

### Who It Helps & Real-World Value
- **Buyers:** Quickly discover products by category or listing feed, save items to a wishlist, track orders, leave reviews, and complete checkout flows.
- **Sellers & Small Businesses:** Publish and manage listings, submit seller applications, monitor dashboard metrics, and reach buyers without building marketplace infrastructure from scratch.
- **Platform Operators:** Centralized modules for users, moderation/applications, rate-limited AI and payment endpoints, newsletters, and contact inquiries.

## Tech Stack

### Backend & Runtime
- **Node.js (ES Modules)** with **Express v5** (`express`)
- **CORS & Security:** `cors`, `express-rate-limit`, `jose`
- **Configuration:** `dotenv`
- **Authentication:** `better-auth` (including Google OAuth flow)

### Database & Integrations
- **Database:** MongoDB Atlas (`mongodb` Node.js driver) with lazy/cached connection handling for serverless cold starts
- **Payments:** Stripe (`stripe`)
- **AI Assistant:** Gemini API integration
- **Image Hosting:** ImgBB integration

### Deployment & Tooling
- **Backend Hosting:** Vercel Serverless Functions (`bikroyhub-backend.vercel.app`)
- **Frontend Hosting:** Vercel (`bikroyhub-frontend.vercel.app`)
- **Testing & Seeding:** Node test runner (`node --test`) and seed script (`scripts/seed.js`)

## Project Structure

```text
.
├── backend/
│   ├── index.js                 # Serverless entry exporting the Express app
│   ├── vercel.json              # Vercel rewrite rules
│   ├── package.json             # Dependencies and scripts (dev, start, test, seed)
│   └── src/
│       ├── app.js               # Express app, CORS, rate limiters, DB guard, routes
│       ├── server.js            # Local/standalone server bootstrap
│       ├── config/              # Environment and MongoDB connection helpers
│       ├── middleware/          # Error handling and not-found middleware
│       ├── modules/             # Feature modules (categories, users, listings, orders,
│       │                        # payments, reviews, wishlist, notifications, dashboard,
│       │                        # ai, uploads, newsletter, contact)
│       └── utils/               # Shared helpers
└── frontend/                    # Web client (Next.js / React app on Vercel)
