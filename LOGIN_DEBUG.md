# Login Navigation Debug Guide

## What I Fixed

1. **Wrapped login handler in DOMContentLoaded** - Ensures the form exists before attaching the handler
2. **Added console logging** - You can see what's happening in browser console
3. **Better error handling** - More specific error messages
4. **Button state management** - Prevents double submissions

## How to Debug

### Step 1: Open Browser Console
1. Go to login page: `http://localhost:3000/user-login.html`
2. Press `F12` to open Developer Tools
3. Click on "Console" tab

### Step 2: Try to Login
1. Enter your email and password
2. Click "Login" button
3. Watch the console for messages:
   - "Attempting login for: [email]"
   - "Response status: [number]"
   - "Response data: [object]"
   - "Login successful, redirecting..."

### Step 3: Check What Happens

**If you see "Response status: 200":**
- Login is successful
- Check if you see "Login successful, redirecting..."
- If not, check if `data.userId` exists

**If you see "Response status: 401":**
- Invalid email or password
- Check your credentials
- Make sure you've signed up first

**If you see "Response status: 400":**
- Missing email or password
- Check form fields

**If you see a network error:**
- Server might not be running
- Check terminal where `npm start` is running
- Make sure server shows "Server running on http://localhost:3000"

## Common Issues

### Issue: "Cannot read property 'userId' of undefined"
**Solution:** The response might not have userId. Check server response in console.

### Issue: Page doesn't redirect after successful login
**Solution:** 
1. Check browser console for errors
2. Try manually: `window.location.href = 'user-dashboard.html'` in console
3. Check if user-dashboard.html exists and is accessible

### Issue: "Network request failed"
**Solution:**
1. Make sure server is running: `npm start`
2. Check if API_BASE_URL is correct: `http://localhost:3000/api`
3. Try accessing: `http://localhost:3000/api/users/login` directly (should give 404 or method not allowed)

## Test Login Manually

Open browser console and run:
```javascript
fetch('http://localhost:3000/api/users/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test@test.com', password: 'test123' })
})
.then(r => r.json())
.then(d => console.log(d));
```

This will show you the exact response from the server.

## Still Not Working?

1. **Check server terminal** - Look for any error messages
2. **Check browser console** - Look for JavaScript errors
3. **Check Network tab** - Press F12 → Network tab → Try login → See the request/response
4. **Verify user exists** - Make sure you've signed up first

