const mysql = require('mysql2');
const config = require('./config');

const connection = mysql.createConnection({
    host: config.database.host,
    user: config.database.user,
    password: config.database.password,
    database: config.database.database
});

console.log('Checking notifications in database...\n');

connection.connect((err) => {
    if (err) {
        console.error('❌ Error connecting to MySQL:', err.message);
        process.exit(1);
    }

    console.log('✅ Connected to MySQL database\n');

    // Get all notifications
    connection.query('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 10', (err, notifications) => {
        if (err) {
            console.error('❌ Error fetching notifications:', err.message);
            connection.end();
            process.exit(1);
        }

        console.log(`Found ${notifications.length} notifications:\n`);
        
        if (notifications.length === 0) {
            console.log('No notifications found in database.');
        } else {
            notifications.forEach((notif, index) => {
                console.log(`${index + 1}. Notification ID: ${notif.id}`);
                console.log(`   User ID: ${notif.user_id}`);
                console.log(`   Type: ${notif.type}`);
                console.log(`   Message: ${notif.message}`);
                console.log(`   Is Read: ${notif.is_read}`);
                console.log(`   Created: ${notif.created_at}`);
                console.log('');
            });
        }

        // Get all users to show their IDs
        connection.query('SELECT id, name, email FROM users', (err, users) => {
            if (err) {
                console.error('Error fetching users:', err.message);
                connection.end();
                return;
            }

            console.log('\nUsers in database:');
            users.forEach(user => {
                console.log(`  ID: ${user.id}, Name: ${user.name}, Email: ${user.email}`);
            });

            connection.end();
        });
    });
});

