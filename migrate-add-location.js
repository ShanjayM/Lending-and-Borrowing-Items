const mysql = require('mysql2');
const config = require('./config');

const connection = mysql.createConnection({
    host: config.database.host,
    user: config.database.user,
    password: config.database.password,
    database: config.database.database
});

connection.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        process.exit(1);
    }

    console.log('Connected to MySQL database');

    // Add latitude and longitude columns to items table
    const migrations = [
        `ALTER TABLE items ADD COLUMN latitude DECIMAL(10, 8) AFTER lender_phone;`,
        `ALTER TABLE items ADD COLUMN longitude DECIMAL(11, 8) AFTER latitude;`
    ];

    let completed = 0;
    migrations.forEach((sql, index) => {
        connection.query(sql, (err, results) => {
            if (err) {
                if (err.code === 'ER_DUP_FIELDNAME') {
                    console.log(`Column already exists, skipping migration ${index + 1}`);
                } else {
                    console.error(`Migration ${index + 1} error:`, err.message);
                }
            } else {
                console.log(`Migration ${index + 1} completed successfully`);
            }
            completed++;
            if (completed === migrations.length) {
                console.log('\nAll migrations completed!');
                connection.end();
            }
        });
    });
});

