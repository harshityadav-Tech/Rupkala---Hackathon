<div align="center">

# 🎨 Roopkala

**Bringing India’s handcrafted heritage from local workshops to the world.**

[![Live Website](https://img.shields.io/badge/Explore%20Live-rupkala.netlify.app-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://rupkala.netlify.app/)
[![GitHub Repository](https://img.shields.io/badge/Source%20Code-Rupkala---Hackathon-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/harshityadav-Tech/Rupkala---Hackathon)

</div>

---

## ✨ Why Roopkala?

Across India, millions of artisans create extraordinary handmade art—yet many never get the chance to sell beyond their local towns. Language barriers, unpolished product photos, uncertainty around fair pricing, and lack of digital marketing know-how often stand in the way.

**Roopkala** bridges that gap. Built as an end-to-end digital companion for Indian creators, it lets artisans work comfortably in their own regional language, turns everyday phone snapshots into studio-ready listings, benchmarks prices against the real market, and offers practical AI-driven growth strategies—connecting authentic Indian craftsmanship with buyers across India and around the globe.

---

## 🌟 What You Can Do on Roopkala

### 🗣️ Speak Your Own Language
India is home to dozens of rich regional languages, and technology should adapt to the creator—not the other way around. Roopkala integrates a language translation API that converts regional Indian languages into **English** or **Hindi** based on whichever feels most natural to the artisan, making onboarding, listing, and managing a store effortless.

### 📸 Studio-Ready Photos with AI Image Enhancement
Not every artisan has access to a professional studio or lighting setup. Using `imageEnhancementService.ts` and `aiProductUploadService.ts`, Roopkala takes raw, everyday photos of handcrafted items and upgrades them into clean, vibrant, storefront-ready product images ready to impress online buyers.

### 💰 Smart Product Price Setter
Pricing handmade work can be tricky—price too high and buyers walk away; price too low and the artisan loses hard-earned value. Roopkala’s **Product Price Setter** compares an artisan's piece against similar products in the market to suggest a fair, competitive price point.

### 📈 AI Business Strategies & Recommendations
Beyond just listing products, Roopkala includes a dedicated **AI Business Strategies & Recommendations** space that gives artisans actionable ideas on positioning, presentation, and growing their reach both domestically and internationally.

### 🌍 Pan-India & Global Storefront
Once a piece is enhanced, translated, and priced, artisans can showcase and sell their creations to art lovers across India and worldwide from one unified platform.

---

## 🛠️ Built With

| Layer | Technologies & Files |
| :--- | :--- |
| **Frontend & UI** | TypeScript (`tsconfig.json`), Vite (`vite.config.ts`), Tailwind CSS (`tailwind.config.js`) |
| **AI & Core Services** | `aiProductUploadService.ts`, `imageEnhancementService.ts`, `api.ts` |
| **Type Architecture** | `src/types/index.ts` |
| **Hosting & Deployment** | Netlify ([rupkala.netlify.app](https://rupkala.netlify.app/)), Vercel (`vercel.json`) |

---

## 📂 Repository Layout

```text
Rupkala---Hackathon/
├── Screenshots/                      # UI previews and product walkthroughs
└── rupkala/                          # Main application source
    ├── src/
    │   ├── services/
    │   │   ├── aiProductUploadService.ts
    │   │   ├── api.ts
    │   │   └── imageEnhancementService.ts
    │   └── types/
    │       └── index.ts
    ├── tailwind.config.js
    ├── tsconfig.json
    ├── vercel.json
    └── vite.config.ts
