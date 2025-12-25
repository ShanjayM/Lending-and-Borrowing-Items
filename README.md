# Item Sharing Platform

A web application for sharing and lending items between users.

## Features

- **User Panel:**
  - User registration and login
  - Browse items available for lending
  - Lend items with details (name, address, description, category, image, pricing)
  - Request items from other users

- **Admin Panel:**
  - Admin dashboard (basic structure)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Database Setup

1. Make sure MySQL is installed and running
2. Update the database credentials in `config.js` if needed (default uses no password):
   ```javascript
   database: {
       host: 'localhost',
       user: 'root',
       password: '', // Empty string = no password (default)
       database: 'item_sharing_db'
   }
   ```
   
   **Note:** Default configuration uses no MySQL password. Update if your MySQL requires a password.
3. Run the SQL script to create the database and tables:
   ```bash
   mysql -u root -p < database.sql
   ```
   Or import `database.sql` using MySQL Workbench or phpMyAdmin.

### 3. Create Uploads Directory

The server will automatically create the `uploads` directory when you start it, but you can create it manually:

```bash
mkdir uploads
```

### 4. Start the Server

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

The server will run on `http://localhost:3000`

### 5. Open the Application

Open `index.html` in your browser or navigate to `http://localhost:3000`

## Project Structure

```
.
├── index.html              # Landing page with admin/user selection
├── user-login.html         # User login page
├── user-signup.html        # User signup page
├── user-dashboard.html     # User dashboard
├── browse-items.html       # Browse available items
├── lend-items.html         # Form to lend items
├── admin-panel.html        # Admin panel
├── styles.css              # All CSS styling
├── script.js               # Frontend JavaScript
├── server.js               # Backend Express server
├── config.js               # Database and server configuration
├── database.sql            # MySQL database schema
├── package.json            # Node.js dependencies
├── SETUP.md                # Detailed setup instructions
├── QUICK_START.md          # Quick start guide
└── uploads/                # Directory for uploaded images (created automatically)
```

## API Endpoints

- `POST /api/users/signup` - User registration
- `POST /api/users/login` - User login
- `GET /api/items` - Get all items
- `POST /api/items` - Add new item (multipart/form-data)
- `POST /api/items/request` - Request an item

## Technologies Used

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express
- **Database:** MySQL
- **File Upload:** Multer
- **Password Hashing:** bcrypt

