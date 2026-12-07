# Novira — Minimalist Design System & Motion Guide

**Design Philosophy:** *"Quiet Luxury Meets Effortless Utility."*  
The interface stays out of the way so the product textures, 3D geometry, and photography take center stage. Generous whitespace, soft neutral surfaces, high-contrast typography, and deliberate, lightweight motion ensure fast load times even on budget smartphones.

---

## 1. Color Palette ("Warm Alabaster & Studio Slate")

This palette avoids harsh pure-black (`#000000`) and clinical stark-white (`#FFFFFF`), opting instead for warm, tactile tones that complement leather, canvas, and fabric textures.

| Role | Color Name | Hex Code | Usage |
| :--- | :--- | :--- | :--- |
| **Primary Background** | Warm Alabaster | `#FAF9F6` | Main page canvas; feels soft, editorial, and easy on the eyes. |
| **Secondary Surface** | Soft Linen | `#F2EFE9` | Product card backgrounds, subtle section dividers, and input fields. |
| **Modal / Elevated Card** | Crisp Ivory | `#FFFFFF` | Right-side product detail panel, active dropdowns, and cart drawer. |
| **Primary Text** | Studio Charcoal | `#1C1B1A` | Headlines, product titles, and prices (high readability). |
| **Secondary Text** | Warm Stone | `#6E6A64` | Descriptions, metadata, subtitles, and helper text. |
| **Primary Accent (CTA)** | Deep Espresso | `#2C2520` | Primary buttons ("Explore Collection", "Book Video Call") for a timeless luxury feel. |
| **WhatsApp Action Accent** | Sage Emerald | `#1F7A4C` | Dedicated strictly to "Order on WhatsApp" buttons so buyers immediately recognize the familiar action. |
| **Borders & Dividers** | Sand Hairline | `#E5E0D8` | `1px` subtle borders around cards, modals, and buttons. |

---

## 2. Typography

Clean, modern sans-serif typography with clear hierarchy and generous line height for mobile readability.

* **Headings Font:** `Plus Jakarta Sans` or `DM Sans` (Geometric, friendly, modern)
  * Hero Headline: `40px` (Mobile: `28px`), Weight: `600`, Letter-spacing: `-0.02em`
  * Section Title: `28px` (Mobile: `22px`), Weight: `600`
  * Product Title (Modal): `24px` (Mobile: `20px`), Weight: `600`
* **Body & UI Font:** `Inter` (Crisp legibility on small screens and bilingual Hindi/English support)
  * Body Copy: `16px`, Line-height: `1.6`, Color: `#6E6A64`
  * Button Text: `15px`, Weight: `500`, Letter-spacing: `0.01em`
  * Micro-copy / Badges: `12px`, Weight: `500`, Uppercase tracking

---

## 3. Layout & Spacing Rules

* **Max Container Width:** `1280px` centered with `24px` horizontal padding on mobile and `48px` on desktop.
* **Product Grid:**
  * Desktop: `3 columns` with `32px` gap.
  * Tablet: `2 columns` with `24px` gap.
  * Mobile: `1 or 2 columns` with `16px` gap and thumb-friendly tap targets (minimum `48px` height for all buttons).
* **Corner Radius:** Soft, organic rounding (`12px` for cards/modals, `8px` for buttons, `9999px` pill shape for tags).

---

## 4. Interaction & Animation Specifications

### A. Product Card Hover (Simple Zoom)
* **Behavior:** When a user hovers over any product card, only the product image smoothly scales up inside its frame. No distracting popups, flashing badges, or layout shifts.
* **CSS / Framer Motion Spec:**
  * Container: `overflow: hidden; border-radius: 12px; background-color: #F2EFE9;`
  * Image Transition: `transform: scale(1.06); transition: transform 400ms cubic-bezier(0.25, 1, 0.5, 1);`
  * Mobile Touch: Standard tap opens the product modal cleanly without sticky hover states.

### B. Product Click → Blurred Backdrop + Split-Screen 3D Modal
When a customer clicks a product card, the interface transitions smoothly into a focused inspection view:

1. **Background Blur Overlay:**
   * The entire main page behind the modal dims and blurs (`background: rgba(28, 27, 26, 0.35); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);`).
   * Clicking outside the modal (on the blurred area) or pressing `Esc` closes the view smoothly.
2. **Split-Screen Modal Container (`max-width: 1040px`, `height: 82vh` on Desktop):**
   * **Left Side (55% width) — Interactive 3D Stage:**
     * Soft studio background (`#F2EFE9`) with subtle radial lighting.
     * **Entrance Animation:** The 3D bag model glides in with a gentle `15°` introductory rotation (`easeOutCubic`, `600ms`) so the user immediately realizes it is a 3D object, not a flat photo.
     * **Scroll & Drag Interaction:** Scrolling the mouse wheel or dragging rotates/tilts the 3D bag smoothly on its axis (`React Three Fiber` + `OrbitControls` with damping enabled).
     * **Performance Fallback:** Includes a lightweight toggle pill at the bottom (`3D View` | `4 Photos`) for low-end devices or slow connections.
   * **Right Side (45% width) — Product Details & Actions:**
     * Clean `#FFFFFF` surface with independent vertical scrolling if details are long.
     * Displays Title, Price, Color Swatches (which dynamically update the 3D model's material color!), Key Specs, **"Order on WhatsApp"** button (`#1F7A4C`), and **"Book a Live Video Call"** button (`#2C2520`).
   * **Mobile Responsive Adaptation (`< 768px`):**
     * Stacks vertically inside a bottom-sheet modal: Top `45%` is the interactive 3D touch-rotatable canvas; Bottom `55%` is the scrollable product info and sticky WhatsApp/Video Call CTA bar.