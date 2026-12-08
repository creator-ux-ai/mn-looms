# MN Looms — Powerloom Textile Ecommerce (MERN Stack)

A complete, beginner-friendly MERN stack ecommerce platform built for **MN Looms**, a powerloom textile manufacturing business.

## Features

- **Customer Storefront (No Login Required):**
  - Modern textile brand Home page, Shop with search & category filters, Product Details with fabric specifications (GSM, width, weave, composition), Shopping Cart, Simple Checkout, Order Confirmation, About Us, and Contact/Enquiry page.
  - Simple checkout requiring only Mobile Number (Name, Delivery Address, and Order Note are optional).
  - Two payment options: **PhonePe QR Payment** (with screenshot upload and manual admin verification) and **Cash on Delivery (COD)**.
- **Admin Dashboard (JWT + bcryptjs Protected):**
  - Secure first-time admin account setup (`/admin/setup`) with no hardcoded passwords.
  - Manage products (add, edit, delete, upload product images, manage prices & stock).
  - Manage fabric categories.
  - View customer orders, mobile numbers, delivery addresses, payment screenshots, manually verify PhonePe payments, and update order statuses.
  - View and manage customer enquiries.

## Project Structure

```text
mn-looms/
├── client/          # React + Vite + Tailwind CSS frontend (http://localhost:5173)
├── server/          # Node.js + Express + MongoDB backend (http://localhost:5000)
├── package.json     # Root scripts (install:all, dev)
├── .env.example     # Environment variable template
├── .gitignore
└── README.md
```

## Quick Setup Guide

### 1. Install Dependencies
Open the `mn-looms` folder in VS Code, open the Terminal (`Ctrl + ~`), and run:
```bash
npm run install:all
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` inside the root `mn-looms/` folder (or inside `mn-looms/server/.env`):
```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=a_long_random_secret_string
```

> **Note:** Even before adding your MongoDB Atlas URL, the storefront loads realistic sample fabrics so you can preview the design right away. To save orders, enquiries, products, and admin accounts permanently, connect your MongoDB Atlas database.

### 3. Add Your PhonePe QR Code
Replace the placeholder QR image at:
`client/public/images/phonepe-qr.png`
with your actual PhonePe business QR code image (keeping the same filename `phonepe-qr.png`).

### 4. Run the Application Locally
From the root `mn-looms` folder:
```bash
npm run dev
```
- Frontend runs at: `http://localhost:5173`
- Backend runs at: `http://localhost:5000`

### 5. Create Your First Admin Account
1. Open `http://localhost:5173/admin/setup` in your browser (available only when no admin account exists yet).
2. Enter your admin name, email, and a strong password.
3. Log in at `http://localhost:5173/admin/login` to manage products, orders, PhonePe verifications, and enquiries.
