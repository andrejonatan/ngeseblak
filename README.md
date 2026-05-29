<div align="center">

<img src="https://img.shields.io/badge/🌸-Blossom%20Cafe-pink?style=for-the-badge" alt="Blossom Cafe" />

# Blossom Cafe

**A production-grade, full-stack restaurant platform built for real-world use.**
Customer ordering · Table reservations · Event bookings · Admin dashboard · Kitchen mode · Business analytics

<br/>

[![Live Demo](https://img.shields.io/badge/🌐%20Live%20Demo-theblossomcafe.in-brightgreen?style=for-the-badge)](https://www.theblossomcafe.in/)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-97%25-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Razorpay](https://img.shields.io/badge/Razorpay-Payments-02042B?style=for-the-badge&logo=razorpay&logoColor=white)](https://razorpay.com/)
[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/)

<br/>

> 🚀 **73+ production deployments · 98 commits · Live custom domain · Real Razorpay payments**

</div>

---

## 📌 What is Blossom Cafe?

Blossom Cafe is not a template or a tutorial project. It is a **fully functional restaurant management system** built from scratch and deployed on a live custom domain. It serves two audiences — customers who order food, book tables, and reserve events, and restaurant admins who manage everything in real time from a separate dashboard.

---

## 🌐 Live Links

| Portal | URL |
|--------|-----|
| 🌸 Customer Website | [www.theblossomcafe.in](https://www.theblossomcafe.in/) |
| 🔧 Admin Dashboard | Separate protected panel |

---

## ✨ Full Feature List

### 👤 Customer Portal

#### 🔐 Authentication
- Sign up / log in with full account
- Continue as **Guest** (no account needed)
- All user data securely stored in Supabase Auth

#### 🛒 Ordering System
- **3 order types:** Delivery (with dynamic delivery charges), Takeaway, and Dine-in
- Full shopping cart with item management
- **Coupon & discount code** system at checkout
- **Razorpay payment gateway** — real online payments, not a dummy checkout

#### 🪑 Table Reservation System
- Interactive **visual table map** — customers see and pick their exact table
- Book tables for any date up to **7 days in advance**
- **3-hour occupancy limit** per booking for efficient turnover
- Real-time seat availability — no double bookings

#### 🎉 Event Booking
- Reserve the **entire restaurant** for private events
- Covers birthdays, anniversaries, corporate events, and custom occasions
- Date and guest count selection

#### 📍 More Customer Features
- Full **About** page with restaurant story and details
- **Live Google Maps** embed for directions
- **WhatsApp direct contact** button for instant queries
- Events and announcements section

---

### 🔧 Admin Dashboard

> Separate, protected admin portal featuring a **3D animated background that tracks the mouse cursor** — built entirely custom without any animation library.

#### 📋 Real-Time Menu Management
- Add, edit, or delete menu items instantly
- Toggle item availability — changes reflect **live on the customer site** with no delay

#### 🎟️ Coupon & Discount Engine
- Create coupon codes with custom discount values
- Set flat or percentage-based discounts
- Activate or deactivate coupons anytime

#### ✏️ Live CMS Controls
- Edit the entire **About section** from the dashboard — no code changes needed
- Update phone numbers, restaurant description, and address
- Manage social links: Instagram, YouTube, Facebook

#### 👨‍🍳 Kitchen Mode
- Dedicated **kitchen display screen** showing live incoming orders
- Built-in **bill generation and printing** — no third-party POS or billing software needed
- Print clean, formatted receipts directly from the browser

#### 📊 Business Analytics
- Revenue tracking: **today · this week · this month · this year**
- Real-time **profit and loss** monitoring
- Full order history and sales breakdown

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (97.2%) |
| Styling | Tailwind CSS |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Payments | Razorpay Payment Gateway |
| Deployment | Vercel (73+ deployments) |
| Animations | Custom 3D CSS + JavaScript |
| Maps | Google Maps Embed API |
| Messaging | WhatsApp API |
| Printing | Browser-native Print API |

---

## 📁 Project Structure

```
blossom-cafe/
├── app/                  # Next.js App Router pages & routes
├── components/           # Reusable UI components
├── hooks/                # Custom React hooks
├── lib/                  # Supabase client & helper utilities
├── public/               # Static assets & images
└── supabase/
    └── migrations/       # Database schema & migrations
```

---

## ⚙️ Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/Himkush1414/blossom-cafe.git
cd blossom-cafe

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
# Add your Supabase and Razorpay credentials

# 4. Start the development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) for the customer portal.

---

## 🔐 Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
```

---

## 👨‍💻 Author

**Manik Rana** — B.Tech CSE Final Year, Dehradun

[![GitHub](https://img.shields.io/badge/GitHub-Himkush1414-181717?style=flat-square&logo=github)](https://github.com/Himkush1414)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Manik%20Rana-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/manik-rana-752154277)
[![Website](https://img.shields.io/badge/Live%20Project-theblossomcafe.in-brightgreen?style=flat-square)](https://www.theblossomcafe.in/)

---

<div align="center">

**If you found this project interesting, consider giving it a ⭐**

*Built end-to-end by Manik Rana — from database design to deployment*

</div>
