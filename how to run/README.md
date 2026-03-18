# 🌐 Global Wealth Community (GWC) - Staking Platform

A full-stack USDT staking and MLM platform with 10-level referral system.

---

## 📋 Requirements (Pehle yeh install karo)

| Tool | Download Link |
|------|--------------|
| Node.js v20+ | https://nodejs.org |
| Git (optional) | https://git-scm.com |
| MongoDB Compass | https://www.mongodb.com/products/compass |

---

## 🗂️ Project Structure

```
GWC-Complete-Project/
├── frontend/          # React App
└── backend/           # Node.js API
```

---

## ⚙️ BACKEND SETUP

### Step 1 — Backend folder mein jao
```bash
cd GWC-Complete-Project/backend
```

### Step 2 — Packages install karo
```bash
npm install
```

### Step 3 — .env file banao
```bash
copy .env.example .env
```

### Step 4 — .env file kholo aur update karo
```env
MONGO_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster.mongodb.net/gwc_database
JWT_SECRET=gwc_super_secret_key_2025
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
CLIENT_URL=http://localhost:3000
PORT=5000
```

> **Gmail App Password kaise milega?**
> 1. Gmail → Settings → Security
> 2. 2-Step Verification ON karo
> 3. App Passwords → Mail → Copy karo

### Step 5 — Backend start karo
```bash
npm start
```

✅ Yeh dikhega:
```
🚀 GWC Server running on port 5000
✅ MongoDB Connected
✅ Admin created! Email: admin@gwc.com | Pass: Admin@12345
✅ Uploads folder ready
```

---

## 🎨 FRONTEND SETUP

### Step 1 — Naya terminal kholo, frontend folder mein jao
```bash
cd GWC-Complete-Project/frontend
```

### Step 2 — Packages install karo
```bash
npm install
```

### Step 3 — Frontend start karo
```bash
npm start
```

✅ Browser mein khulega: `http://localhost:3000`

---

## 🔑 LOGIN CREDENTIALS

### Admin Login:
- **URL:** http://localhost:3000/admin
- **Email:** admin@gwc.com
- **Password:** Admin@12345

### Normal User:
- Register karo at: http://localhost:3000/login
- Email mein OTP aayega → verify karo → Dashboard

---

## 📱 PAGES & URLS

| Page | URL |
|------|-----|
| Landing Page | http://localhost:3000 |
| Login/Register | http://localhost:3000/login |
| Dashboard | http://localhost:3000/dashboard |
| Staking | http://localhost:3000/staking |
| Finance | http://localhost:3000/finance |
| My Team | http://localhost:3000/referral |
| Admin Panel | http://localhost:3000/admin |

---

## 💰 STAKING PLANS

| Plan | Min | Max | Daily Return | Duration |
|------|-----|-----|-------------|---------|
| Starter | $50 | $499 | 1.5%/day | 30 days |
| Silver | $500 | $1,999 | 2.0%/day | 45 days |
| Gold | $2,000 | $4,999 | 2.5%/day | 60 days |
| Platinum | $5,000 | Unlimited | 3.0%/day | 80 days |

---

## 👥 REFERRAL COMMISSION (10 Levels)

| Level | Commission |
|-------|-----------|
| Level 1 | 10% |
| Level 2 | 8% |
| Level 3 | 6% |
| Level 4 | 5% |
| Level 5 | 4% |
| Level 6 | 3% |
| Level 7 | 2% |
| Level 8 | 1.5% |
| Level 9 | 0.5% |
| Level 10 | 0.5% |

---

## 🛠️ ADMIN PANEL FEATURES

1. **Dashboard** — Total users, deposits, withdrawals stats
2. **Users** — All users list with wallet balances
3. **Deposits** — Approve/Reject pending deposits
4. **Withdrawals** — Approve/Reject pending withdrawals
5. **Distribute Rewards** — Daily staking rewards sab users ko dena

> ⚠️ **Daily Rewards:** Admin Panel → Dashboard → "Distribute Daily Rewards" button roz dabao!

---

## 🔄 HOW IT WORKS (User Journey)

```
Register → OTP Verify → Login → Deposit USDT
    → Admin Approves → Balance Add →
    Stake → Daily Rewards → Withdraw
```

---

## 🚨 COMMON ISSUES & FIXES

| Problem | Fix |
|---------|-----|
| MongoDB not connecting | Internet check karo, Atlas IP whitelist mein 0.0.0.0/0 add karo |
| Email OTP not coming | Gmail App Password check karo |
| Port 5000 busy | `netstat -ano \| findstr :5000` → task kill karo |
| Frontend blank page | `npm install` dobara karo |

---

## 🌐 LIVE HOSTING (Optional)

- **Frontend** → Vercel (vercel.com) - Free
- **Backend** → Railway (railway.app) - Free
- **Database** → MongoDB Atlas - Free

---

## 📞 TECH STACK

- **Frontend:** React.js + React Router
- **Backend:** Node.js + Express.js
- **Database:** MongoDB Atlas
- **Auth:** JWT + Bcrypt
- **Email:** Nodemailer + Gmail SMTP
- **File Upload:** Multer

---

*Built with ❤️ — Global Wealth Community Platform*
