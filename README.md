# 🔐 SecureVault – Advanced Password Manager

<p align="center">
  <img src="public/securevault-logo.svg" alt="SecureVault Logo" width="120" />
</p>

<p align="center">
  <strong>SecureVault</strong> — A modern, secure password manager built with Next.js, MongoDB, and AES-256 encryption.
</p>

<p align="center">
  <a href="https://github.com/kushalmanke/securevault/blob/main/LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-green.svg" alt="License: MIT" />
  </a>
  <a href="https://nextjs.org">
    <img src="https://img.shields.io/badge/Next.js-14-black.svg" alt="Next.js 14" />
  </a>
  <a href="https://www.mongodb.com">
    <img src="https://img.shields.io/badge/MongoDB-6.0-green.svg" alt="MongoDB" />
  </a>
  <a href="https://nodejs.org">
    <img src="https://img.shields.io/badge/Node.js-20+-green.svg" alt="Node.js" />
  </a>
</p>

---

## 📋 Table of Contents

- [About](#about)
- [Screenshots](#screenshots)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [How It Works](#how-it-works)
- [Security Architecture](#security-architecture)
- [Future Features](#future-features)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)

---

## 📖 About

**SecureVault** is a modern, professional password manager designed for individuals and teams who prioritize security. It provides a zero-knowledge style architecture where your credentials are encrypted and stored securely.

Built with **Next.js 14**, **MongoDB**, and **AES-256 encryption**, SecureVault offers a beautiful, responsive interface for managing passwords, secure notes, and payment cards.

### Key Highlights

- 🔒 **Secure Authentication** – JWT-based login with bcrypt password hashing
- 💾 **Encrypted Storage** – AES-256 encryption for all vault data
- 🎨 **Modern UI** – Beautiful dark/light mode interface
- ⚡ **Fast Performance** – Built on Next.js App Router
- 📱 **Responsive** – Works on desktop and mobile devices

---

## 📸 Screenshots

### Authentication Pages

| Signup | Login |
|--------|-------|
| ![Signup](screnshot/screencapture-localhost-3000-signup-2026-03-12-14_41_54.png) | ![Login](screnshot/screencapture-localhost-3000-login-2026-03-12-15_22_44.png) |

### Main Dashboard

| Dashboard | Password Vault |
|-----------|---------------|
| ![Dashboard](screnshot/screencapture-localhost-3000-2026-03-12-15_23_15.png) | ![Vault](screnshot/screencapture-localhost-3000-vault-2026-03-12-15_23_35.png) |

### Vault Features

| Edit Password | Password Generator |
|---------------|-------------------|
| ![Edit Modal](screnshot/screencapture-localhost-3000-vault-2026-03-12-15_23_52.png) | ![Generator](screnshot/screencapture-localhost-3000-generator-2026-03-12-15_24_15.png) |

### Security & Notes

| Password Checker | Secure Notes |
|-----------------|--------------|
| ![Checker](screnshot/screencapture-localhost-3000-checker-2026-03-12-15_24_36.png) | ![Notes](screnshot/screencapture-localhost-3000-notes-2026-03-12-15_24_56.png) |

### Cards & Settings

| Payment Cards | Security Center | Settings |
|--------------|-----------------|----------|
| ![Cards](screnshot/screencapture-localhost-3000-cards-2026-03-12-15_26_04.png) | ![Security](screnshot/screencapture-localhost-3000-security-2026-03-12-15_26_20.png) | ![Settings](screnshot/screencapture-localhost-3000-settings-2026-03-12-15_26_39.png) |

---

## ✨ Features

### Core Features

| Feature | Description |
|---------|-------------|
| 🔐 **Secure Login** | JWT-based authentication with bcrypt password hashing |
| 🗄️ **Password Vault** | Grid-based interface to view, add, edit, and delete credentials |
| 🎲 **Password Generator** | Customizable password generator with length, uppercase, numbers, and symbols |
| 📊 **Password Strength Checker** | Real-time analysis with time-to-crack estimates |
| 📝 **Secure Notes** | Encrypted storage for sensitive notes |
| 💳 **Payment Cards** | Store and manage payment card information securely |
| 🛡️ **Security Center** | Dashboard showing weak/reused passwords and security score |
| 🌙 **Dark/Light Mode** | Beautiful theme toggle in navbar |
| 📱 **Responsive UI** | Works seamlessly on desktop, tablet, and mobile |
| 🔍 **Search** | Quick search across vault items |

### Security Features

| Feature | Description |
|---------|-------------|
| 🔒 **AES Encryption** | All vault data encrypted with AES-256 |
| 🧂 **bcrypt Hashing** | Passwords hashed with bcrypt (cost factor 12) |
| 🔑 **JWT Tokens** | Secure session management |
| 🏦 **MongoDB Storage** | Encrypted data stored in MongoDB |
| 👁️ **Masked Display** | Sensitive data hidden by default |
| ⏰ **Auto-Lock** | Session security with token expiration |

### UI Features

| Feature | Description |
|---------|-------------|
| 🎨 **Modern Dashboard** | Beautiful glassmorphism design |
| 💳 **Card-Based Vault** | Visual card layout for credentials |
| ✨ **Animated Modals** | Smooth Framer Motion animations |
| 📊 **Real-Time Stats** | Live password strength analysis |
| 🧭 **Smooth Navigation** | Animated sidebar transitions |

---

## 🛠️ Tech Stack

### Frontend

| Technology | Purpose |
|------------|----------|
| ![Next.js](https://img.shields.io/badge/Next.js-14-black.svg) | React framework with App Router |
| ![React](https://img.shields.io/badge/React-18-blue.svg) | UI library |
| ![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-38bdf8.svg) | Utility-first CSS framework |
| ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue.svg) | Type-safe JavaScript |
| ![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-white.svg) | Animation library |
| ![Lucide](https://img.shields.io/badge/Lucide_Icons-latest-green.svg) | Icon library |

### Backend

| Technology | Purpose |
|------------|----------|
| ![Next.js API](https://img.shields.io/badge/API_Routes-black.svg) | Server-side API endpoints |
| ![MongoDB](https://img.shields.io/badge/MongoDB-6.0-green.svg) | NoSQL database |
| ![Mongoose](https://img.shields.io/badge/Mongoose-8-green.svg) | MongoDB ODM |
| ![bcrypt](https://img.shields.io/badge/bcrypt-12-green.svg) | Password hashing |
| ![JWT](https://img.shields.io/badge/JWT-7d8791.svg) | Token authentication |
| ![crypto-js](https://img.shields.io/badge/crypto--js-AES-green.svg) | AES encryption |

---

## 📂 Project Structure

```
securevault/
├── app/                          # Next.js App Router
│   ├── api/                     # API Routes
│   │   ├── auth/                # Authentication endpoints
│   │   │   ├── login/           # Login API
│   │   │   ├── logout/          # Logout API
│   │   │   └── register/         # Registration API
│   │   └── vault/               # Vault CRUD endpoints
│   ├── checker/                 # Password Strength Checker
│   ├── generator/               # Password Generator
│   ├── vault/                   # Password Vault
│   ├── notes/                   # Secure Notes
│   ├── cards/                   # Payment Cards
│   ├── security/                # Security Center
│   ├── settings/                # Settings Page
│   ├── login/                   # Login Page
│   ├── signup/                  # Signup Page
│   ├── layout.tsx               # Root Layout
│   ├── page.tsx                 # Dashboard
│   └── globals.css              # Global Styles
├── components/                  # React Components
│   ├── layout/                 # Layout Components
│   │   ├── AppShell.tsx         # Main App Shell
│   │   ├── Navbar.tsx           # Top Navigation
│   │   └── Sidebar.tsx          # Sidebar Navigation
│   ├── dashboard/               # Dashboard Cards
│   │   ├── PasswordGeneratorCard.tsx
│   │   ├── PasswordCheckerCard.tsx
│   │   ├── VaultPreviewCard.tsx
│   │   └── SecurityDashboardCard.tsx
│   ├── vault/                   # Vault Components
│   │   ├── VaultCard.tsx        # Vault Item Card
│   │   ├── AddPasswordModal.tsx # Add/Edit Modal
│   │   └── Favicon.tsx         # Website Favicon
│   ├── auth/                    # Auth Components
│   │   └── AuthProvider.tsx    # Auth Context
│   └── ui/                      # UI Components
├── lib/                         # Utility Functions
│   ├── db.ts                   # MongoDB Connection
│   ├── auth.ts                 # JWT Functions
│   ├── encryption.ts           # AES Encryption
│   ├── passwordUtils.ts        # Password Utilities
│   └── domain.ts               # Domain Helpers
├── models/                      # Mongoose Models
│   ├── User.ts                 # User Model
│   └── VaultItem.ts            # Vault Item Model
├── public/                      # Static Assets
│   └── securevault-logo.svg    # Project Logo
├── .env                        # Environment Variables
├── .env.example                # Environment Template
├── package.json                # Dependencies
├── tailwind.config.ts         # Tailwind Configuration
├── tsconfig.json              # TypeScript Config
└── next.config.js              # Next.js Config
```

---

## 🚀 Installation

### Prerequisites

- **Node.js** 20 or higher
- **MongoDB** (local or Atlas cloud)
- **npm** or **yarn**

### Step 1: Clone the Repository

```bash
git clone https://github.com/kushalmanke/securevault.git
cd securevault
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# MongoDB Atlas Connection String
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/cpass?retryWrites=true&w=majority

# JWT Secret (use a strong random string)
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# Vault Encryption Key (32+ characters for AES-256)
VAULT_ENCRYPTION_KEY=your-32-character-encryption-key!!
```

### Step 4: Run MongoDB

**Option A: MongoDB Atlas (Cloud)**
- Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Create a cluster and get your connection string

**Option B: Local MongoDB**
```bash
# macOS (Homebrew)
brew install mongodb-community
brew services start mongodb-community

# Ubuntu/Debian
sudo apt update
sudo apt install mongodb
sudo systemctl start mongodb
```

### Step 5: Start the Development Server

```bash
npm run dev
```

### Step 6: Open in Browser

Navigate to: **[http://localhost:3000](http://localhost:3000)**

---

## 🔐 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb+srv://user:pass@cluster.mongodb.net/cpass` |
| `JWT_SECRET` | Secret key for JWT signing | `your-secret-key-min-32-chars` |
| `VAULT_ENCRYPTION_KEY` | AES-256 encryption key (32+ chars) | `your-32-character-aes-key!!` |

---

## ⚙️ How It Works

### Authentication Flow

```
1. User visits /login or /signup
2. User enters credentials
3. API validates against MongoDB
4. bcrypt compares password with hash
5. On success: JWT token generated
6. Token stored in localStorage
7. Redirected to dashboard
```

### Vault Data Flow

```
1. User logs in → JWT token verified
2. Dashboard loads → Fetches vault data
3. Data decrypted → Displayed in UI
4. User adds/edits → Re-encrypted → Saved to MongoDB
5. All sensitive data masked by default
```

### Security Flow

```
1. Password Hashing: bcrypt (cost 12)
2. Vault Encryption: AES-256 (crypto-js)
3. Session: JWT tokens (7-day expiry)
4. API Protection: Token verification middleware
```

---

## 🛡️ Security Architecture

### Password Security

- **bcrypt** with cost factor 12 for password hashing
- Never store plain-text passwords
- Salting prevents rainbow table attacks

### Vault Encryption

- **AES-256** encryption for all vault items
- Encryption key stored in environment variable
- Zero-knowledge style architecture

### Session Security

- **JWT** tokens with 7-day expiration
- Tokens verified on every API request
- Secure HTTP-only cookie option available

### Best Practices

- ✅ Passwords hashed, never stored in plain text
- ✅ AES encryption for sensitive data
- ✅ JWT tokens with expiration
- ✅ Environment variables for secrets
- ✅ Input validation and sanitization
- ✅ HTTPS in production

---

## 🔮 Future Features

We're constantly improving SecureVault! Here are planned features:

| Feature | Status |
|---------|--------|
| 🌐 **Browser Extension** | Planned |
| 🔐 **Two-Factor Authentication (2FA)** | Planned |
| 🔒 **End-to-End Encryption** | Planned |
| ☁️ **Cloud Sync** | Planned |
| 📱 **Mobile App (iOS/Android)** | Planned |
| 👥 **Team/Organization Sharing** | Planned |
| 📊 **Advanced Security Reports** | Planned |
| 🔔 **Security Alerts** | Planned |

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

### Development Setup

```bash
# Fork the repository
# Clone your fork
git clone https://github.com/YOUR_USERNAME/securevault.git

# Create a feature branch
git checkout -b feature/amazing-feature

# Make changes and commit
git commit -m "Add amazing feature"

# Push to your fork
git push origin feature/amazing-feature

# Create Pull Request
```

### Coding Standards

- Use **TypeScript** for type safety
- Follow **TailwindCSS** conventions
- Keep components **modular** and **reusable**
- Add **comments** for complex logic
- Test thoroughly before submitting

### Report Issues

Found a bug or have a suggestion? [Open an issue](https://github.com/kushalmanke/securevault/issues)!

---

## 📄 License

This project is licensed under the **MIT License**.

```
MIT License

Copyright (c) 2024 Kushal Manke

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 👨‍💻 Author

<p align="center">
  <img src="https://github.com/kushalmanke.png" alt="Kushal Manke" width="100" style="border-radius: 50%;" />
</p>

<p align="center">
  <strong>Kushal Manke</strong><br>
  <a href="https://github.com/kushalmanke">GitHub</a> • <a href="https://linkedin.com/in/kushalmanke">LinkedIn</a> • <a href="https://twitter.com/kushalmanke">Twitter</a>
</p>

---

<p align="center">
  Made with ❤️ and 🔒 for a more secure internet
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Thank_You!-blue.svg" alt="Thank You" />
</p>
