const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');
const config = require('./config');

// Read SQL file
const sqlFile = fs.readFileSync(path.join(__dirname, 'database.sql'), 'utf8');

// Create connection without database first (for creating the database)
const connection = mysql.createConnection({
    host: config.database.host,
    user: config.database.user,
    password: config.database.password,
    multipleStatements: true
});

console.log('Connecting to MySQL server...');
console.log(`Host: ${config.database.host}`);
console.log(`User: ${config.database.user}`);
console.log(`Password: ${config.database.password ? '***' : '(no password)'}\n`);

connection.connect((err) => {
    if (err) {
        console.error('❌ Error connecting to MySQL');
        console.error('Error code:', err.code || 'Unknown');
        console.error('Error message:', err.message || 'No error message');
        console.error('\nTroubleshooting steps:');
        console.error('1. Check if MySQL is installed');
        console.error('2. Check if MySQL service is running:');
        console.error('   - XAMPP: Start MySQL from XAMPP Control Panel');
        console.error('   - WAMP: Start MySQL from WAMP menu');
        console.error('   - Windows Service: Open Services (services.msc) and start MySQL');
        console.error('3. Verify MySQL credentials in config.js');
        console.error('4. Try connecting manually with MySQL Workbench or command line');
        console.error('\nCommon solutions:');
        console.error('- If using XAMPP: Open XAMPP Control Panel → Start MySQL');
        console.error('- If using WAMP: Click WAMP icon → Start MySQL');
        console.error('- Check if MySQL port 3306 is available');
        process.exit(1);
    }

    console.log('✅ Connected to MySQL server');
    console.log('Creating database and tables...\n');

    // Execute all SQL statements
    connection.query(sqlFile, (err, results) => {
        if (err) {
            // Check for specific errors
            if (err.code === 'ER_DB_CREATE_EXISTS') {
                console.log('⚠ Database already exists, continuing...');
            } else if (err.code === 'ER_TABLE_EXISTS_ERROR') {
                console.log('⚠ Some tables already exist, continuing...');
            } else {
                console.error('❌ Error setting up database:', err.message);
                console.error('Error code:', err.code);
                connection.end();
                process.exit(1);
            }
        }

        console.log('✓ Database created/verified');
        console.log('✓ Tables created/verified');
        console.log('\n✅ Database setup completed successfully!');
        console.log('\nNext steps:');
        console.log('1. Start the server: npm start');
        console.log('2. Open browser: http://localhost:3000');
        
        connection.end();
    });
});

