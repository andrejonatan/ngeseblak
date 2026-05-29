<div align="center">

# 🌸 Blossom Cafe

### A full-stack restaurant management platform with customer ordering, table reservations, event bookings, and a complete admin dashboard — built with Next.js, TypeScript, and Supabase.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-theblossomcafe.in-green?style=for-the-badge)](https://www.theblossomcafe.in/)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-97%25-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?style=for-the-badge&logo=supabase)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Deployed-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/)

</div>

---

## 🚀 Live Demo

👉 **Customer Website:** [www.theblossomcafe.in](https://www.theblossomcafe.in/)

---

## ✨ Features

### 👤 Customer Side

#### Authentication
- Login with account or continue as **Guest**
- User data stored securely in Supabase

#### Ordering System
- **3 order modes:** Delivery (with delivery charges), Takeaway, and Dine-in
- Full cart system with item customization
- **Coupon & discount codes** at checkout

#### Table Reservation
- Visual, interactive **table map** — customers pick their exact table
- Book tables for future dates (up to 7 days in advance)
- **3-hour time slot limit** per booking to manage turnover
- Real-time availability tracking

#### Event Booking
- Reserve the **entire restaurant** for private events
- Supports birthdays, anniversaries, corporate gatherings, and more

#### More
- **About section** with restaurant story and team info
- **Live Google Maps** location integration
- **WhatsApp direct contact** button
- Events calendar and announcements

---

### 🔧 Admin Dashboard (Separate Panel)

> A dedicated admin portal with a **3D animated background** that responds to mouse cursor movement.

#### Menu Management
- Add, edit, or remove menu items in **real time**
- Mark items as unavailable instantly (reflects live on customer site)

#### Coupon & Discount System
- Create and manage discount codes
- Set percentage or flat discounts

#### CMS Controls
- Edit the entire **About section** live — phone numbers, descriptions, social links
- Update Instagram, YouTube, and Facebook links from the dashboard

#### Kitchen Mode
- Dedicated **kitchen display** for incoming orders
- Built-in **bill printing system** — no third-party billing software needed
- Print formatted receipts directly from the browser

#### Business Analytics
- Track revenue for **today, this week, this month, and this year**
- Monitor **profit/loss** in real time
- Order history and sales breakdown

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, TypeScript, Tailwind CSS |
| Backend | Supabase (PostgreSQL + Auth + Realtime) |
| Deployment | Vercel (73+ deployments) |
| Animations | Custom 3D CSS/JS cursor effects |
| Integrations | Google Maps API, WhatsApp API |
| Printing | Browser-native print system |

---

## 📁 Project Structure

```
blossom-cafe/
├── app/              # Next.js app router pages
├── components/       # Reusable UI components
├── hooks/            # Custom React hooks
├── lib/              # Supabase client & utilities
├── public/           # Static assets
└── supabase/
    └── migrations/   # Database schema migrations
```

---

## ⚙️ Getting Started (Local Setup)

```bash
# 1. Clone the repository
git clone https://github.com/Himkush1414/blossom-cafe.git
cd blossom-cafe

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Fill in your Supabase URL and anon key

# 4. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the customer site.

---

## 🔐 Environment Variables

Create a `.env.local` file with:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## 👨‍💻 Author

**Manik Rana**
- GitHub: [@Himkush1414](https://github.com/Himkush1414)
- LinkedIn: [manik-rana-752154277](https://www.linkedin.com/in/manik-rana-752154277)

---

<div align="center">
Built with passion by Manik Rana — B.Tech CSE, Final Year
</div>
