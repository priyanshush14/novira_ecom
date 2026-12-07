# Product & Design Requirements Document (PRD): Novira E-Commerce Platform

| Metadata | Details |
| :--- | :--- |
| **Product Name** | Novira Direct-to-Consumer (D2C) Web Store & Admin Suite |
| **Version** | 1.0 (MVP + Phase 2 Growth Features) |
| **Target Launch** | Core Store Live: **12 Dec 2026** \| 99% Complete: **31 Dec 2026** \| Brand Promo: **1 Jan 2027** |
| **Primary Stack** | React, Tailwind CSS, Three.js (R3F), Framer Motion, Node.js/Express, MongoDB, Cloudinary |

---

## 1. Executive Summary & Strategic Goal

### 1.1 Problem Statement
Currently, Novira sells bags on third-party marketplaces (Meesho). While this generates initial sales, it creates three major bottlenecks:
1. **Zero Brand Equity:** Customers remember the marketplace, not Novira.
2. **No Customer Ownership:** No access to visitor data, search intent, or retargeting channels.
3. **Low Trust for New D2C Brands:** First-time online buyers hesitate to buy directly from standalone websites without inspecting product quality.

### 1.2 Solution
Build **Novira’s own minimalist, mobile-first D2C web store** featuring:
* **Interactive 3D Product Exploration** (hero showcase + split-screen 3D modal).
* **1-on-1 Live Video Call Booking** per product so the founder can build personal trust.
* **Zero-Friction WhatsApp Ordering** tailored to Indian consumer habits.
* **Full-Funnel Admin Analytics & Campaign Engine** to track user behavior, recover abandoned carts, and scale into new categories (clothes, custom items, phone covers).

---

## 2. Design & UX Architecture (Minimalist System)

### 2.1 Visual Language & Color Palette
* **Design Style:** Minimalist, airy, warm studio aesthetic focused on product craftsmanship.
* **Color Tokens:**
  * Primary Canvas: `#FAF9F6` (Warm Alabaster)
  * Card / 3D Stage Surface: `#F2EFE9` (Soft Linen)
  * Elevated Panel / Modal Right Side: `#FFFFFF` (Crisp Ivory)
  * Primary Text: `#1C1B1A` (Studio Charcoal)
  * Secondary Text: `#6E6A64` (Warm Stone)
  * Primary Brand CTA: `#2C2520` (Deep Espresso)
  * WhatsApp Order CTA: `#1F7A4C` (Sage Emerald)
  * Borders: `#E5E0D8` (Sand Hairline)

### 2.2 Core Motion & Interaction Rules
1. **Product Card Hover (Simple Zoom):**
   * Hovering over a product card triggers a smooth `scale(1.06)` zoom on the product image (`400ms cubic-bezier(0.25, 1, 0.5, 1)`) within an `overflow-hidden` container. No cluttered hover overlays.
2. **Product Click (Blurred Backdrop + Split-Screen 3D Modal):**
   * **Backdrop:** Background page blurs (`backdrop-filter: blur(12px)`) with a `35%` dark tint (`rgba(28, 27, 26, 0.35)`).
   * **Left Panel (55% Desktop / Top 45% Mobile):** Interactive Three.js / React Three Fiber 3D product stage. Features a smooth entrance rotation, scroll-linked tilt/zoom, and touch/mouse 360° orbit controls. Includes a fallback toggle to view 4 standard static photos for low-end devices.
   * **Right Panel (45% Desktop / Bottom 55% Mobile):** Clean product description, price, color variant swatches, bulleted specs, **"Order on WhatsApp"** primary button, and **"Book a Live Video Call"** secondary button.

---

## 3. Functional Requirements — Customer Storefront

| ID | Feature | Detailed Requirements | Priority |
| :--- | :--- | :--- | :--- |
| **CUST-01** | **Home Page & 3D Hero** | Minimalist landing page with a lightweight, compressed 3D hero bag showcase, brand value props, featured best-sellers grid, and category navigation. | P0 (Week 1) |
| **CUST-02** | **Category Architecture** | Flexible category schema. Launches with **Bags**; structured to seamlessly add **Clothes**, **Custom Items**, and **Phone Covers** later without code rewrites. | P0 (Week 1) |
| **CUST-03** | **Split-Screen Product Modal & Page** | Clicking a product blurs the background and opens the Left-3D / Right-Details split view. Supports 4 high-res photos + compressed `.glb/.gltf` 3D model, price, specs, and customer photo reviews. | P0 (Week 1–3) |
| **CUST-04** | **Search & Filtering** | Instant search bar (by product name/keyword) + filters for Category, Price Range, and Color. Logs all search queries (including zero-result searches) to the backend. | P1 (Week 2) |
| **CUST-05** | **Cart & Wishlist** | Persistent local/session storage for Cart and Wishlist items. Supports coupon code application and quantity adjustments. | P0 (Week 1) |
| **CUST-06** | **1-Tap WhatsApp Ordering** | Generates a clean, formatted WhatsApp click-to-chat message containing item names, selected colors, quantities, coupon applied, and total price, pre-addressed to the owner's WhatsApp Business number. | P0 (Week 1) |
| **CUST-07** | **Live Video-Call Booking** | Interactive slot picker showing the owner's available dates/times. *Week 1:* Sends chosen slot + product name to WhatsApp. *Week 2:* Syncs directly with the Admin Video-Call Calendar to prevent double bookings. | P0 (Week 1–2) |
| **CUST-08** | **Order Tracking** | Public lookup page using Order ID or Phone Number showing 4 clear milestones: `Confirmed` → `Packed` → `Shipped` → `Delivered`. | P1 (Week 2) |
| **CUST-09** | **Bilingual Support (EN / HI)** | Toggle in header to switch UI copy and navigation between English and Hindi. | P2 (Week 3) |
| **CUST-10** | **Privacy & Social** | Lightweight privacy notice banner explaining behavior analytics, plus Instagram links and native share buttons on products. | P0 (Week 1) |

---

## 4. Functional Requirements — Admin Dashboard & Analytics

Protected via JWT authentication for the store owner.

### 4.1 Product & Inventory Management (CRUD)
* Create, edit, and delete products with title, description, price, discount price, category, color variants, stock count, and up to **4 images + 1 compressed 3D model (`.glb`)** via Cloudinary.
* **Low-Stock Alerts:** Visual dashboard warning and alert badge when any item drops below a configurable threshold (e.g., `< 5 units`).

### 4.2 Behavioral Analytics & Insights
* **Traffic Overview:** Daily, weekly, and monthly unique visitors, page views, and traffic source attribution (`Instagram`, `WhatsApp`, `Google`, `Direct`).
* **Search Intelligence:**
  * Top searched keywords.
  * **Zero-Result Searches log:** Identifies exact terms customers searched for that returned 0 products (guides future inventory expansion).
* **Funnel & Cart Tracking:**
  * Tracks user journey events: `Page Visit` → `Product Click (3D View)` → `Add to Cart` → `Book Video Call` → `WhatsApp Order Initiated` → `Order Confirmed`.
  * Identifies abandoned carts with product details and customer contact (if entered during call booking or lead capture).

### 4.3 Visual Data Reporting (Recharts / Chart.js)
* **Line Charts:** Daily visits vs. confirmed sales over time.
* **Bar Charts:** Top-viewed and top-selling products/categories.
* **Conversion Funnel Chart:** Drop-off visualization from visitor to buyer.
* **Peak-Hours Heatmap:** Shows what time of day and day of week traffic peaks (helps schedule video-call availability and campaign blasts).

### 4.4 Orders, Invoices & Video-Call Calendar
* **Order Manager:** View all WhatsApp orders, update statuses (`Confirmed`, `Packed`, `Shipped`, `Delivered`), record payment proof, and **auto-generate downloadable PDF GST Invoices**.
* **Availability Calendar:** Owner sets recurring or custom daily time slots for live video calls; booked calls appear on the calendar with product links and customer WhatsApp numbers.

---

## 5. Campaign & Retention Engine (Phase 2 — Week 3)

1. **Automated Customer Segmentation:**
   * *New Visitors* | *Repeat Buyers* | *Cart Abandoners* | *High Spenders* | *Booked Call (Did Not Buy)*
2. **Targeted WhatsApp Reminders:**
   * One-click pre-filled WhatsApp follow-up templates for each segment (e.g., *"Hi [Name], you were looking at the Astra Tote earlier—would you like a quick 2-minute live video look before it sells out?"*).
3. **Coupons & Offers:**
   * Create percentage or flat discount codes (e.g., `FIRST10`, `FESTIVE200`) with expiry dates and usage limits.
4. **Campaign Attribution:**
   * UTM/link tracking showing views, clicks, and orders generated per campaign.

---

## 6. Technical Architecture & Performance Guardrails

### 6.1 Tech Stack
* **Frontend:** React (Vite), Tailwind CSS, Framer Motion (UI transitions & hover zoom), Three.js / `@react-three/fiber` + `@react-three/drei` (3D viewer).
* **Backend:** Node.js + Express REST API, JWT Auth.
* **Database:** MongoDB (Collections: `Products`, `Categories`, `Orders`, `Bookings`, `AnalyticsEvents`, `Coupons`).
* **Media Storage:** Cloudinary (automatic WebP/AVIF image optimization + CDN hosting for compressed `.glb` 3D models).
* **Hosting:** Vercel or Netlify (Frontend), Render or Railway (Backend).

### 6.2 3D Performance Strategy ("Wow Without Waiting")
* **Strict File Budget:** Every 3D bag model must be Draco-compressed to **under 1.5 MB** (`< 30k` triangles).
* **Lazy Loading:** Three.js canvas loads asynchronously *only* in the Hero and when a user clicks a product card—never blocking initial page paint.
* **Graceful Fallback:** Automatic detection of low-memory devices or slow `3G` connections defaults the modal to the lightweight 4-photo carousel with an optional "Load 3D View" button.
* **Target Lighthouse Mobile Performance Score:** `≥ 85`.

---

## 7. Phased Launch Roadmap (December 2026 – January 2027)

| Timeline | Phase | Key Deliverables |
| :--- | :--- | :--- |
| **5 – 12 Dec 2026** | **Week 1: Core Store Live** | • Minimalist Home Page + lightweight 3D Hero<br>• Bags category + Product Grid (with hover zoom)<br>• Split-screen modal (blurred background, 4 photos + initial 3D setup)<br>• Cart, 1-tap WhatsApp Order, & WhatsApp Video-Call booking<br>• Admin Login + Product CRUD + Basic visit tracking + Privacy Notice<br>• **Milestone:** Site live on custom domain on **12 Dec 2026**. |
| **13 – 19 Dec 2026** | **Week 2: Admin & Analytics** | • Search & zero-result tracking + Cart abandonment tracking<br>• Admin Dashboard charts (Visits, Top Products, Conversion Funnel)<br>• Full Video-Call Availability Calendar<br>• Order Management + Low-Stock Alerts |
| **20 – 26 Dec 2026** | **Week 3: 3D Viewer & Growth** | • Full interactive 3D Product Viewer inside split-screen modal (with color switching)<br>• Customer segments + Coupon code engine + Abandoned-cart WhatsApp reminders<br>• Verified Customer Photo Reviews + English/Hindi toggle |
| **27 – 31 Dec 2026** | **Week 4: Polish & QA** | • Auto-generated GST PDF invoices<br>• SEO meta tags, OpenGraph previews, & automated DB backups<br>• Real product photography & 3D asset upload<br>• Speed optimization & testing on budget Android phones |
| **1 Jan 2027** | **Official Brand Launch** | • Begin public marketing across Instagram, WhatsApp broadcasts, and physical packaging insert cards (strictly compliant with Meesho policies). |

---

## 8. Future Roadmap (Post-Jan 2027)
* **Payment Gateway Integration:** Razorpay / UPI direct checkout alongside WhatsApp ordering.
* **Customer Accounts:** Passwordless Phone + OTP login for saved addresses and instant reorder history.
* **Category Expansion:** Onboarding Clothes, Custom Items, and Phone Covers using the existing flexible category schema.