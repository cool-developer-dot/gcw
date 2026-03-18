# 🌐 Global Wealth Community — Complete Project

## 📁 Project Structure
```
GWC-Complete-Project/
├── frontend/          ← React pages (JSX files)
│   └── src/pages/
│       ├── LandingPage.jsx
│       ├── AuthPage.jsx
│       ├── Dashboard.jsx
│       ├── StakingPage.jsx
│       ├── ReferralPage.jsx
│       ├── FinancePage.jsx
│       └── AdminPanel.jsx
│
└── backend/           ← Node.js + Express + MongoDB
    ├── server.js
    ├── package.json
    ├── .env.example
    ├── models/
    │   ├── User.js
    │   ├── Staking.js
    │   └── Finance.js
    ├── routes/
    │   ├── auth.js
    │   ├── user.js
    │   ├── staking.js
    │   ├── deposit.js
    │   ├── withdrawal.js
    │   ├── referral.js
    │   ├── admin.js
    │   └── transaction.js
    └── middleware/
        └── auth.js
```

---

## 🖥️ LAPTOP PE CHALANE KA TARIKA

### Step 1 — Install Karo (Sirf Ek Baar)
1. **Node.js** install karo: https://nodejs.org (LTS version)
2. **MongoDB** install karo: https://www.mongodb.com/try/download/community
3. **VS Code** install karo: https://code.visualstudio.com

---

### Step 2 — Backend Chalao

```bash
# 1. Backend folder mein jao
cd GWC-Complete-Project/backend

# 2. Dependencies install karo
npm install

# 3. .env file banao
cp .env.example .env
# .env file open karo aur apni settings daalo

# 4. uploads folder banao
mkdir -p uploads/deposits

# 5. Server start karo
npm run dev
```

✅ Backend: `http://localhost:5000`

---

### Step 3 — Frontend Chalao

```bash
# 1. New React app banao
npx create-react-app gwc-frontend
cd gwc-frontend

# 2. Hamari JSX files copy karo
# frontend/src/pages/ folder ke saare files copy karo => gwc-frontend/src/pages/

# 3. React Router install karo
npm install react-router-dom axios

# 4. Frontend start karo
npm start
```

✅ Frontend: `http://localhost:3000`

---

## 🔌 API Endpoints

### Auth
| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/auth/register | Register |
| POST | /api/auth/verify-otp | Verify OTP |
| POST | /api/auth/login | Login |
| POST | /api/auth/forgot-password | Forgot password |
| POST | /api/auth/reset-password | Reset password |
| GET  | /api/auth/me | Get current user |

### User
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/user/profile | Get profile |
| PUT | /api/user/profile | Update profile |
| GET | /api/user/wallet | Wallet balances |

### Staking
| Method | URL | Description |
|--------|-----|-------------|
| GET  | /api/staking/plans | Get all plans |
| POST | /api/staking/stake | Create stake |
| GET  | /api/staking/my-stakes | My stakes |
| POST | /api/staking/unstake/:id | Unstake |

### Deposit/Withdrawal
| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/deposit/manual | Submit deposit |
| GET  | /api/deposit/history | Deposit history |
| POST | /api/withdrawal/request | Request withdrawal |
| GET  | /api/withdrawal/history | Withdrawal history |

### Referral
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/referral/team | Direct team |
| GET | /api/referral/stats | Referral stats |

### Admin (Admin only)
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/admin/dashboard | Stats |
| GET | /api/admin/users | All users |
| PUT | /api/admin/users/:id/block | Block/unblock |
| GET | /api/admin/deposits/pending | Pending deposits |
| PUT | /api/admin/deposits/:id/approve | Approve deposit |
| PUT | /api/admin/deposits/:id/reject | Reject deposit |
| GET | /api/admin/withdrawals/pending | Pending withdrawals |
| PUT | /api/admin/withdrawals/:id/approve | Approve withdrawal |
| POST | /api/admin/distribute-rewards | Distribute daily rewards |

---

## ⚙️ .env Settings

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/gwc_database
JWT_SECRET=apna_koi_bhi_secret_likho
EMAIL_USER=apni_gmail@gmail.com
EMAIL_PASS=gmail_app_password
CLIENT_URL=http://localhost:3000
```

---

## 📞 Tech Stack
- **Frontend**: React.js + Tailwind CSS
- **Backend**: Node.js + Express.js
- **Database**: MongoDB + Mongoose
- **Auth**: JWT + bcrypt
- **Email**: Nodemailer (Gmail)

---

*Built for Global Wealth Community Platform*
