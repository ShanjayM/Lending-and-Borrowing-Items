# Windows Setup Guide

## Setting Up MySQL Database on Windows

Since `mysql` command might not be in your PATH on Windows, here are **3 easy ways** to set up the database:

### Method 1: Using Node.js Script (Easiest) ⭐ Recommended

1. Make sure you've installed dependencies:
   ```bash
   npm install
   ```

2. Update `config.js` if needed (password is already set to empty by default):
   ```javascript
   database: {
       host: 'localhost',
       user: 'root',
       password: '',  // Empty string = no password (default)
       database: 'item_sharing_db'
   }
   ```
   
   **Note:** The default configuration uses no password. If your MySQL has a password, update it here.

3. Run the setup script:
   ```bash
   npm run setup-db
   ```

That's it! The script will create the database and all tables automatically.

### Method 2: Using MySQL Workbench (GUI)

1. Open **MySQL Workbench**
2. Connect to your MySQL server (usually `localhost`)
3. Click on **File → Open SQL Script**
4. Select `database.sql` from your project folder
5. Click the **Execute** button (⚡ icon) or press `Ctrl+Shift+Enter`
6. Wait for "Script executed successfully" message

### Method 3: Using MySQL Command Line (If MySQL is in PATH)

1. Open **Command Prompt** or **PowerShell**
2. Navigate to your project folder:
   ```bash
   cd C:\Users\shanj\Desktop\1
   ```

3. If MySQL is installed, find the MySQL bin directory (usually `C:\Program Files\MySQL\MySQL Server 8.0\bin\`)
4. Use the full path:
   ```bash
   "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p < database.sql
   ```

   Or add MySQL to your PATH:
   - Search "Environment Variables" in Windows
   - Edit "Path" variable
   - Add: `C:\Program Files\MySQL\MySQL Server 8.0\bin`
   - Restart Command Prompt

### Method 4: Using XAMPP/WAMP phpMyAdmin

1. Start XAMPP/WAMP and ensure MySQL is running
2. Open phpMyAdmin (usually `http://localhost/phpmyadmin`)
3. Click on **SQL** tab
4. Copy the entire contents of `database.sql`
5. Paste into the SQL text area
6. Click **Go**

## Verify Database Setup

After running any method above, verify the database was created:

1. Open MySQL Workbench or phpMyAdmin
2. You should see database `item_sharing_db` with 3 tables:
   - `users`
   - `items`
   - `requests`

## Next Steps

Once the database is set up:

1. **Start the server:**
   ```bash
   npm start
   ```

2. **Open your browser:**
   ```
   http://localhost:3000
   ```

## Troubleshooting

### "Access denied" error
- Check your MySQL password in `config.js`
- Make sure MySQL root user has proper permissions

### "Can't connect to MySQL server"
- Make sure MySQL service is running
- Check if MySQL is installed
- Verify host is `localhost` (or your MySQL server address)

### "Database already exists"
- This is fine! The script will continue
- Or manually drop the database if you want a fresh start:
  ```sql
  DROP DATABASE IF EXISTS item_sharing_db;
  ```

## Need Help?

- Check `SETUP.md` for detailed instructions
- Check `QUICK_START.md` for quick reference
- Make sure MySQL is installed: [Download MySQL](https://dev.mysql.com/downloads/mysql/)

