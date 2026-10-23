# ⚡ TaxPulse Pro — Freelancer Multi-Client Billing & Tax Portal

[![Node.js](https://img.shields.io/badge/Node.js-v18+-green.svg)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.21-lightgrey.svg)](https://expressjs.com/)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas_Cloud-brightgreen.svg)](https://www.mongodb.com/atlas)
[![Socket.IO](https://img.shields.io/badge/Real--Time-Socket.IO-black.svg)](https://socket.io/)
[![Postman](https://img.shields.io/badge/API_Testing-Postman_Collection-orange.svg)](https://www.postman.com/)

---

## 📌 Project Overview

**TaxPulse Pro** is an end-to-end billing, invoicing, and tax management web application built for freelancers, software consultants, and digital creators. It simplifies international and domestic client billing, auto-generates dynamic on-screen UPI QR codes, tracks deductible business expenses, and optimizes taxes under the Section 44ADA presumptive taxation scheme.

---

## 🚀 Key Features

### 🏢 Multi-Client & Global Invoicing
- **Multi-Currency Support:** Auto-converts USD, EUR, GBP, AED, CAD, and SGD to INR using real-time exchange rates.
- **Dynamic UPI Payment QR Codes:** Automatically generates scan-and-pay UPI QR codes directly on invoices for instant settlement via GPay, PhonePe, and Paytm.
- **Export & Domestic GST Logic:** Distinguishes domestic billing (18% GST) from 0% zero-rated export of services.
- **Studio Print & PDF Invoices:** Clean, print-ready invoices complete with business details, banking info (IFSC / SWIFT), and itemized service tables.

### 🏛️ Tax Optimization & Section 44ADA Engine
- **New Tax Regime Slab Engine:** Calculates tax liabilities dynamically according to the latest tax brackets.
- **Section 44ADA Presumptive Calculator:** Calculates tax declaring 50% of gross professional receipts as taxable income vs. the normal tax regime.
- **Section 87A Full Tax Rebate:** Automatically applies rebates when eligible taxable income falls within rebate limits.
- **One-Click CA Export:** Export client invoices and expense records to CSV for accounting and audit reviews.

### 🧾 Business Expense Tracker & Receipts
- **Receipt Attachments:** Upload physical receipts, invoices, and bills (JPEG, PNG, PDF) using Multer storage.
- **In-App Receipt Viewer:** Interactive modal for viewing attached receipts directly inside the app.
- **Deductible Categories:** Categorize expenses by Software & Subscriptions, Hardware Equipment, Rent, Travel, Marketing, and Professional Fees.

### 📈 Financial Analytics & Visualizations
- **Executive KPI Bar:** Real-time visibility into Realization Rate, Average Invoice Size, and Net Profit Margins.
- **5 Dynamic Charts:** Monthly Cashflow, Currency Share, Invoice Settlement Status, Client Revenue, and Expense Category Breakdown.
- **Timeframe Filters:** Switch between 3 Months, 6 Months, 12 Months, or All-Time records.
- **AI-Powered Insights:** Client concentration risk analysis and Section 44ADA ₹75 Lakh turnover ceiling tracker.

### 📡 Real-time Updates with Socket.IO
- Instant synchronization across tabs and devices whenever an invoice is created, updated, or marked paid.

---

## 🛠️ Tech Stack

- **Backend:** Node.js, Express.js (RESTful MVC Architecture, ES Modules)
- **Database:** MongoDB Atlas (Mongoose ODM)
- **Authentication:** JSON Web Tokens (JWT) & bcryptjs password hashing
- **File Uploads:** Multer
- **Real-Time:** Socket.IO WebSockets
- **Frontend:** Semantic HTML5, CSS3 (Glassmorphic Dark SaaS UI), Vanilla ES6+ JavaScript, Chart.js

---

## 💻 How to Run Locally

### Prerequisites
- [Node.js](https://nodejs.org/) (Version 18 or higher)
- A MongoDB database (MongoDB Atlas cloud connection string or local MongoDB instance)

### 1. Clone the repository
```bash
git clone https://github.com/Yash3074/Freelancer_MultiClient_Billing.git
cd Freelancer_MultiClient_Billing
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup environment variables
Create a `.env` file in the project root directory (you can copy `.env.example`):
```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string_here
JWT_SECRET=your_jwt_secret_key_here
CLIENT_URL=http://localhost:5000
```

### 4. Start the server
```bash
npm start
```
For development with auto-reload:
```bash
npm run dev
```

### 5. Open in browser
Navigate to:
```
http://localhost:5000
```

---

## 🧪 API Endpoints Reference

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Register new account | Public |
| `POST` | `/api/v1/auth/login` | Authenticate user & get JWT token | Public |
| `GET` | `/api/v1/auth/me` | Get current user profile | Private |
| `PUT` | `/api/v1/auth/profile` | Update profile, banking & UPI info | Private |
| `POST` | `/api/v1/auth/logo` | Upload business logo | Private |
| `GET` | `/api/v1/clients` | Get all clients | Private |
| `POST` | `/api/v1/clients` | Create new client | Private |
| `PUT` | `/api/v1/clients/:id` | Update client details | Private |
| `DELETE`| `/api/v1/clients/:id` | Delete client | Private |
| `GET` | `/api/v1/invoices` | Get all invoices (with filters) | Private |
| `POST` | `/api/v1/invoices` | Create invoice with tax calculation | Private |
| `PATCH`| `/api/v1/invoices/:id/payment`| Update invoice payment status | Private |
| `GET` | `/api/v1/invoices/public/:token` | Public invoice verification link | Public |
| `GET` | `/api/v1/expenses` | Get all expenses | Private |
| `POST` | `/api/v1/expenses` | Create expense with receipt upload | Private |
| `DELETE`| `/api/v1/expenses/:id` | Delete expense and receipt file | Private |
| `GET` | `/api/v1/tax/dashboard` | Tax dashboard calculations & 44ADA | Private |
| `POST` | `/api/v1/ai/categorize-expense`| AI expense categorization | Private |
| `GET` | `/api/v1/ai/client-risk/:clientId`| AI client payment health predictor | Private |
