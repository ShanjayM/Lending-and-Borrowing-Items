# Site Not Opening - Troubleshooting Guide

## Quick Checks

### 1. Is the Server Running?

Check if you see this message in your terminal:
```
✅ Connected to MySQL database
Server running on http://localhost:3000
Open http://localhost:3000 in your browser
```

**If not running:**
```bash
npm start
```

### 2. What URL Are You Using?

**Correct URLs:**
- ✅ `http://localhost:3000`
- ✅ `http://localhost:3000/index.html`
- ✅ `http://127.0.0.1:3000`

**Wrong URLs:**
- ❌ `file:///C:/Users/.../index.html` (opening file directly)
- ❌ `localhost:3000` (missing http://)

### 3. Check Browser Console

1. Open browser (Chrome/Firefox/Edge)
2. Press `F12` to open Developer Tools
3. Go to "Console" tab
4. Look for any red error messages
5. Share the errors if you see any

### 4. Check Server Terminal

Look for any error messages in the terminal where you ran `npm start`

## Common Issues and Solutions

### Issue: "Cannot GET /"

**Solution:**
- Make sure you're accessing `http://localhost:3000` (not just opening the HTML file)
- The server must be running

### Issue: "Connection Refused" or "Site Can't Be Reached"

**Possible causes:**
1. Server is not running
2. Port 3000 is already in use
3. Firewall blocking the connection

**Solutions:**

1. **Start the server:**
   ```bash
   npm start
   ```

2. **Check if port is in use:**
   ```bash
   netstat -ano | findstr :3000
   ```
   If something is using port 3000, either:
   - Stop that application
   - Change port in `config.js`:
     ```javascript
     port: 3001  // or any other port
     ```

3. **Check firewall:**
   - Windows Firewall might be blocking Node.js
   - Allow Node.js through firewall if prompted

### Issue: Page Loads But Shows Blank/White Screen

**Possible causes:**
1. CSS/JS files not loading
2. JavaScript errors
3. API connection issues

**Solutions:**

1. **Check browser console (F12)** for errors
2. **Check Network tab (F12 → Network)** to see if files are loading
3. **Verify all files exist:**
   - `styles.css`
   - `script.js`
   - All HTML files

### Issue: "CORS Error" in Console

**Solution:**
- Make sure you're accessing via `http://localhost:3000`
- Don't open HTML files directly (file://)
- CORS is already configured in server.js

### Issue: Database Connected But Page Not Loading

**Solution:**
- Database connection is separate from serving web pages
- Make sure server is running: `npm start`
- Access via `http://localhost:3000`

## Step-by-Step Fix

1. **Stop the server** (if running):
   - Press `Ctrl + C` in the terminal

2. **Start the server:**
   ```bash
   npm start
   ```

3. **Wait for these messages:**
   ```
   Connected to MySQL database
   Server running on http://localhost:3000
   ```

4. **Open browser:**
   - Type: `http://localhost:3000`
   - Press Enter

5. **If still not working:**
   - Check browser console (F12)
   - Check server terminal for errors
   - Try a different browser
   - Try `http://127.0.0.1:3000`

## Testing the Server

Test if server is responding:

1. **Open browser**
2. **Go to:** `http://localhost:3000`
3. **You should see:** "Welcome to Item Sharing Platform" page

If you see that, the server is working! ✅

## Still Not Working?

Share these details:
1. What URL are you using?
2. What error message do you see (if any)?
3. What shows in browser console (F12)?
4. What shows in server terminal?
5. Are you opening the HTML file directly or via the server?

