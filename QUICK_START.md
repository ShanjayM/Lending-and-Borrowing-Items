# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database

**Windows Users (Recommended):**
```bash
npm run setup-db
```

**Or use MySQL Workbench:**
1. Open MySQL Workbench
2. File → Open SQL Script → Select `database.sql`
3. Click Execute (⚡)

**Linux/Mac:**
```bash
mysql -u root -p < database.sql
```

### 3. Update Database Config (if needed)
The default `config.js` uses no password. If your MySQL has a password, edit `config.js`:
```javascript
password: 'YOUR_PASSWORD_HERE'  // Or leave as '' for no password
```

### 4. Start Server
```bash
npm start
```

### 5. Open Browser
Navigate to: `http://localhost:3000`

## ✅ That's it! You're ready to go!

### Test the Application:
1. Click "User Panel"
2. Click "Sign up" to create an account
3. Login with your credentials
4. Click "Lend Items" to add an item
5. Click "Browse Items" to see all items
6. Click "Request to Lend" on any item

## 📝 Need Help?
See `SETUP.md` for detailed instructions and troubleshooting.

