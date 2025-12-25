# MySQL Password Setup Guide

## Current Issue

Your MySQL root user requires a password, but `config.js` is set to use no password.

**Error:** `Access denied for user 'root'@'localhost' (using password: NO)`

## Solution Options

### Option 1: Find and Use Your MySQL Password (Recommended)

**If you remember setting a password during MySQL installation:**

1. **Test the connection:**
   ```bash
   npm run test-mysql
   ```
   Enter your MySQL password when prompted.

2. **Update `config.js`** with your password:
   ```javascript
   password: 'your_mysql_password_here'
   ```

3. **Run database setup:**
   ```bash
   npm run setup-db
   ```

### Option 2: Reset MySQL Root Password to Empty

**If you want to remove the password requirement:**

#### Method A: Using MySQL Workbench

1. Open MySQL Workbench
2. Try to connect (it will fail, but that's okay)
3. Go to Server → Users and Privileges
4. Select `root@localhost`
5. Change password or set to empty
6. Apply changes

#### Method B: Using Command Line (as Administrator)

1. **Stop MySQL service:**
   ```bash
   net stop MySQL95
   ```

2. **Start MySQL in safe mode:**
   ```bash
   "C:\Program Files\MySQL\MySQL Server 9.5\bin\mysqld.exe" --skip-grant-tables
   ```
   (Adjust path based on your MySQL version)

3. **Open new Command Prompt** and connect:
   ```bash
   "C:\Program Files\MySQL\MySQL Server 9.5\bin\mysql.exe" -u root
   ```

4. **Reset password:**
   ```sql
   USE mysql;
   UPDATE user SET authentication_string='' WHERE User='root';
   FLUSH PRIVILEGES;
   EXIT;
   ```

5. **Restart MySQL service:**
   ```bash
   net start MySQL95
   ```

### Option 3: Create New MySQL User Without Password

1. **Connect to MySQL** (you'll need the current password):
   - Use MySQL Workbench
   - Or command line: `mysql -u root -p`

2. **Create new user:**
   ```sql
   CREATE USER 'appuser'@'localhost' IDENTIFIED BY '';
   GRANT ALL PRIVILEGES ON *.* TO 'appuser'@'localhost';
   FLUSH PRIVILEGES;
   ```

3. **Update `config.js`:**
   ```javascript
   user: 'appuser',
   password: ''
   ```

4. **Run setup:**
   ```bash
   npm run setup-db
   ```

## Quick Test

Run this to test your MySQL connection:
```bash
npm run test-mysql
```

This will prompt you for your password and tell you if it works.

## After Setting Password

Once you have the correct password:

1. **Update `config.js`:**
   ```javascript
   database: {
       host: 'localhost',
       user: 'root',
       password: 'your_password_here',  // Your actual password
       database: 'item_sharing_db'
   }
   ```

2. **Run database setup:**
   ```bash
   npm run setup-db
   ```

3. **Start server:**
   ```bash
   npm start
   ```

## Still Can't Remember Password?

1. **Check MySQL installation notes** - password might be in installation documentation
2. **Check if password is saved** in MySQL Workbench connections
3. **Reset password** using Option 2 above
4. **Reinstall MySQL** (last resort) - choose "No password" during installation

