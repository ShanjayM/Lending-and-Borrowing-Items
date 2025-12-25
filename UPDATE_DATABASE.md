# Database Update Required

## Important: Update Your Database

The database schema has been updated with new features. You need to run these SQL commands to update your existing database:

### Option 1: Run the updated database.sql

1. **Backup your current database** (if you have data you want to keep)
2. **Run the updated database.sql**:
   ```bash
   npm run setup-db
   ```

### Option 2: Manual SQL Updates

If you have existing data and want to update the schema manually, run these SQL commands:

```sql
USE item_sharing_db;

-- Add status column to users table
ALTER TABLE users 
ADD COLUMN status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending';

-- Add lender_name and lender_phone to items table
ALTER TABLE items 
ADD COLUMN lender_name VARCHAR(100) NOT NULL DEFAULT '',
ADD COLUMN lender_phone VARCHAR(20) NOT NULL DEFAULT '';

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    type VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    related_id INT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Update Existing Users

If you have existing users, you may want to approve them:

```sql
-- Approve all existing users (optional)
UPDATE users SET status = 'approved' WHERE status = 'pending';
```

## After Updating

1. Restart your server: `npm start`
2. Test the new features:
   - Sign up a new user (should be pending)
   - Login as admin and approve users
   - Try lending and borrowing items

