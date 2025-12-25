# MySQL Standalone Setup Guide

## Starting MySQL Service on Windows

### Method 1: Using Services (Recommended)

1. **Open Services:**
   - Press `Win + R`
   - Type `services.msc`
   - Press Enter

2. **Find MySQL Service:**
   - Look for "MySQL" or "MySQL80" in the list
   - It might be named:
     - `MySQL80`
     - `MySQL`
     - `MySQL Server 8.0`

3. **Start the Service:**
   - Right-click on the MySQL service
   - Click "Start"
   - Wait until Status shows "Running"

4. **Set to Auto-start (Optional):**
   - Right-click → Properties
   - Set "Startup type" to "Automatic"
   - Click OK

### Method 2: Using Command Line

**Option A: Using net start**
```bash
net start MySQL80
```

Or if your service has a different name:
```bash
net start MySQL
```

**Option B: Using sc command**
```bash
sc start MySQL80
```

**Option C: Using the batch file**
Double-click `start-mysql.bat` in your project folder

### Method 3: Using MySQL Workbench

1. Open MySQL Workbench
2. If it can't connect, MySQL service is not running
3. Start the service using Method 1 or 2 above
4. Try connecting again in MySQL Workbench

## Verify MySQL is Running

### Check Service Status:
```bash
sc query MySQL80
```

Look for `STATE` - it should show `RUNNING`

### Test Connection:
1. Open MySQL Workbench
2. Try to connect to `localhost` with:
   - Username: `root`
   - Password: (leave empty if no password)
3. If connection succeeds, MySQL is running

## Common Issues

### Issue: "Service name is invalid"
**Solution:** Find the exact service name:
```bash
sc query type= service | findstr /i mysql
```

### Issue: "Access Denied"
**Solution:** Run Command Prompt as Administrator:
1. Right-click Command Prompt
2. Select "Run as administrator"
3. Try the start command again

### Issue: "Service won't start"
**Possible causes:**
- Port 3306 is already in use
- MySQL configuration error
- Insufficient permissions

**Solutions:**
1. Check if another MySQL instance is running
2. Check MySQL error logs (usually in `C:\ProgramData\MySQL\MySQL Server 8.0\Data\`)
3. Restart your computer
4. Reinstall MySQL if needed

## After Starting MySQL

Once MySQL service is running:

1. **Run database setup:**
   ```bash
   npm run setup-db
   ```

2. **Start your server:**
   ```bash
   npm start
   ```

3. **Open browser:**
   ```
   http://localhost:3000
   ```

## Quick Commands Reference

```bash
# Check if MySQL is running
sc query MySQL80

# Start MySQL
net start MySQL80

# Stop MySQL
net stop MySQL80

# Restart MySQL
net stop MySQL80
net start MySQL80
```

## Need Help?

- Check `TROUBLESHOOTING.md` for more solutions
- Verify MySQL is installed: Check "Programs and Features"
- Check MySQL installation path: Usually `C:\Program Files\MySQL\`
- Check MySQL data directory: Usually `C:\ProgramData\MySQL\`

