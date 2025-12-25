# Troubleshooting Guide

## Common Errors and Solutions

### Error: "Error connecting to MySQL" (Empty error message)

This usually means MySQL server is not running or not installed.

#### Solution 1: Start MySQL Service

**If using XAMPP:**
1. Open XAMPP Control Panel
2. Find "MySQL" in the list
3. Click "Start" button
4. Wait until it shows "Running" (green)
5. Try `npm run setup-db` again

**If using WAMP:**
1. Click WAMP icon in system tray
2. Go to "MySQL" → "Start Service"
3. Wait until icon turns green
4. Try `npm run setup-db` again

**If using MySQL as Windows Service:**
1. Press `Win + R`
2. Type `services.msc` and press Enter
3. Find "MySQL" or "MySQL80" service
4. Right-click → Start
5. Try `npm run setup-db` again

#### Solution 2: Check if MySQL is Installed

**Check if MySQL is installed:**
- Look for MySQL in "Programs and Features"
- Or check if you have XAMPP/WAMP installed

**If not installed, install one of these:**
- **XAMPP** (Recommended for beginners): [Download XAMPP](https://www.apachefriends.org/)
- **WAMP**: [Download WAMP](https://www.wampserver.com/)
- **MySQL Standalone**: [Download MySQL](https://dev.mysql.com/downloads/mysql/)

#### Solution 3: Test MySQL Connection Manually

1. Open MySQL Workbench
2. Try to connect to `localhost` with user `root` and no password
3. If it works, MySQL is running
4. If it doesn't work, MySQL is not running or not installed

### Error: "Access denied for user 'root'@'localhost'"

This means MySQL requires a password or the user doesn't exist.

**Solution:**
1. Check if your MySQL has a password
2. If yes, update `config.js`:
   ```javascript
   password: 'your_mysql_password'
   ```
3. If you forgot the password, you may need to reset it

### Error: "Can't connect to MySQL server on 'localhost'"

**Possible causes:**
- MySQL service is not running
- MySQL is running on a different port
- Firewall is blocking the connection

**Solutions:**
1. Start MySQL service (see Solution 1 above)
2. Check MySQL port (default is 3306)
3. Temporarily disable firewall to test

### Error: "Database already exists"

This is not an error! The script will continue and create tables.

### Error: "ER_TABLE_EXISTS_ERROR"

This means tables already exist. This is fine if you're re-running the setup.

**To start fresh:**
1. Open MySQL Workbench
2. Connect to your server
3. Run:
   ```sql
   DROP DATABASE IF EXISTS item_sharing_db;
   CREATE DATABASE item_sharing_db;
   ```
4. Then run `npm run setup-db` again

## Quick Checklist

Before running `npm run setup-db`, make sure:

- [ ] MySQL is installed (XAMPP/WAMP/MySQL)
- [ ] MySQL service is running
- [ ] `config.js` has correct credentials
- [ ] You have internet (for npm install if needed)
- [ ] Node.js is installed (`node --version`)

## Still Having Issues?

1. **Check MySQL is running:**
   - XAMPP: Green "Running" status
   - WAMP: Green icon in system tray
   - Services: MySQL service status is "Running"

2. **Test connection manually:**
   - Open MySQL Workbench
   - Try connecting with same credentials as `config.js`
   - If it works there, it should work in the script

3. **Check error details:**
   - Run `npm run setup-db` again
   - Copy the full error message
   - Check the error code and message

4. **Verify config.js:**
   ```javascript
   database: {
       host: 'localhost',  // Should be localhost
       user: 'root',       // Usually root
       password: '',       // Empty if no password
       database: 'item_sharing_db'
   }
   ```

## Getting Help

If you're still stuck:
1. Share the complete error message
2. Share your MySQL setup (XAMPP/WAMP/Standalone)
3. Share your `config.js` (without password if sensitive)

