# Complete Setup Guide

## Prerequisites

1. **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
2. **MySQL** (v5.7 or higher) - [Download](https://dev.mysql.com/downloads/)
3. **npm** (comes with Node.js)

## Step-by-Step Setup

### 1. Install Node.js Dependencies

Open terminal/command prompt in the project directory and run:

```bash
npm install
```

This will install all required packages:
- express (web server)
- mysql2 (MySQL driver)
- cors (cross-origin resource sharing)
- multer (file upload handling)
- bcrypt (password hashing)

### 2. Setup MySQL Database

#### Option A: Using MySQL Command Line

1. Open MySQL command line or MySQL Workbench
2. Login to MySQL:
   ```bash
   mysql -u root -p
   ```
3. Run the SQL script:
   ```sql
   source database.sql
   ```
   Or copy and paste the contents of `database.sql` into MySQL Workbench

#### Option B: Using MySQL Workbench

1. Open MySQL Workbench
2. Connect to your MySQL server
3. Go to File → Open SQL Script
4. Select `database.sql`
5. Click the Execute button (⚡)

### 3. Configure Database Connection

Edit `config.js` and update the database credentials:

```javascript
database: {
    host: 'localhost',
    user: 'root',
    password: 'YOUR_MYSQL_PASSWORD',  // Update this
    database: 'item_sharing_db'
}
```

Or create a `.env` file (optional):

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=item_sharing_db
PORT=3000
```

### 4. Start the Server

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

You should see:
```
Connected to MySQL database
Server running on http://localhost:3000
```

### 5. Open the Application

Open your web browser and navigate to:

```
http://localhost:3000/index.html
```

Or simply open `index.html` in your browser (if server is running).

## Troubleshooting

### Database Connection Error

**Error:** `Database connection error`

**Solutions:**
1. Make sure MySQL service is running
2. Verify database credentials in `config.js`
3. Ensure database `item_sharing_db` exists (run `database.sql`)
4. Check MySQL user has proper permissions

### Port Already in Use

**Error:** `Port 3000 is already in use`

**Solutions:**
1. Change port in `config.js`:
   ```javascript
   port: 3001  // or any available port
   ```
2. Or stop the process using port 3000

### Image Upload Not Working

**Error:** `Item image is required`

**Solutions:**
1. Make sure `uploads/` directory exists (created automatically)
2. Check file size (max 5MB)
3. Only image files are allowed (.jpg, .png, .gif, etc.)

### CORS Errors

If you see CORS errors in browser console:
- Make sure server is running
- Access via `http://localhost:3000` not `file://`
- Check `cors` package is installed

## Testing the Application

1. **Signup:** Create a new user account
2. **Login:** Login with your credentials
3. **Lend Item:** Add an item to lend (fill all fields, upload image)
4. **Browse Items:** View all available items
5. **Request Item:** Click "Request to Lend" on any item

## Project Structure

```
.
├── index.html              # Landing page
├── user-login.html         # User login
├── user-signup.html        # User registration
├── user-dashboard.html     # User dashboard
├── browse-items.html       # Browse items page
├── lend-items.html         # Lend item form
├── admin-panel.html        # Admin panel
├── styles.css              # All styles
├── script.js               # Frontend JavaScript
├── server.js               # Backend server
├── config.js               # Configuration
├── database.sql            # Database schema
├── package.json            # Dependencies
└── uploads/                # Uploaded images (auto-created)
```

## API Endpoints

- `POST /api/users/signup` - Register new user
- `POST /api/users/login` - User login
- `GET /api/items` - Get all items
- `POST /api/items` - Add new item (multipart/form-data)
- `POST /api/items/request` - Request an item

## Next Steps

- Add admin panel features
- Add request management
- Add user profile page
- Add item search/filter
- Add email notifications

