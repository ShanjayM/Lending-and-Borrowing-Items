const mysql = require('mysql2');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

console.log('MySQL Connection Test\n');
console.log('Your MySQL root user requires a password.');
console.log('Let\'s test the connection with your password.\n');

rl.question('Enter your MySQL root password (or press Enter to try no password): ', (password) => {
    const connection = mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: password || '',
        multipleStatements: true
    });

    console.log('\nTesting connection...\n');

    connection.connect((err) => {
        if (err) {
            console.error('❌ Connection failed:', err.message);
            console.error('\nPossible solutions:');
            console.error('1. The password is incorrect');
            console.error('2. MySQL root user requires a password');
            console.error('3. Check your MySQL installation');
            console.error('\nTo find/reset your MySQL password:');
            console.error('- Check MySQL installation notes');
            console.error('- Use MySQL Workbench to reset password');
            console.error('- Or update config.js with the correct password');
            rl.close();
            process.exit(1);
        }

        console.log('✅ Connection successful!');
        console.log('\nYour MySQL password is:', password ? '***' : '(no password)');
        console.log('\nUpdate config.js with:');
        console.log('password: \'' + password + '\'');
        console.log('\nThen run: npm run setup-db');
        
        connection.end();
        rl.close();
    });
});

