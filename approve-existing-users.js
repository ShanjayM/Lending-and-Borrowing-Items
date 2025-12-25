const mysql = require('mysql2');
const config = require('./config');

const connection = mysql.createConnection({
    host: config.database.host,
    user: config.database.user,
    password: config.database.password,
    database: config.database.database
});

console.log('Approving existing users...\n');

connection.connect((err) => {
    if (err) {
        console.error('❌ Error connecting to MySQL:', err.message);
        process.exit(1);
    }

    console.log('✅ Connected to MySQL database');

    // Update all existing users to approved status
    connection.query(
        "UPDATE users SET status = 'approved' WHERE status = 'pending' OR status IS NULL",
        (err, results) => {
            if (err) {
                console.error('❌ Error updating users:', err.message);
                connection.end();
                process.exit(1);
            }

            console.log(`✅ Updated ${results.affectedRows} user(s) to approved status`);
            console.log('\nAll existing users can now login!');
            console.log('New users will still require admin approval.');
            
            connection.end();
        }
    );
});

