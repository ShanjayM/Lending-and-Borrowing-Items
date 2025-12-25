const mysql = require('mysql2');
const config = require('./config');

const connection = mysql.createConnection({
    host: config.database.host,
    user: config.database.user,
    password: config.database.password,
    database: config.database.database,
    multipleStatements: true
});

console.log('Starting database migration...\n');

connection.connect((err) => {
    if (err) {
        console.error('❌ Error connecting to MySQL:', err.message);
        process.exit(1);
    }

    console.log('✅ Connected to MySQL database');
    console.log('Applying migrations...\n');

    const migrations = [
        {
            name: 'Add status column to users table',
            sql: `ALTER TABLE users 
                  ADD COLUMN IF NOT EXISTS status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending'`
        },
        {
            name: 'Add lender_name to items table',
            sql: `ALTER TABLE items 
                  ADD COLUMN IF NOT EXISTS lender_name VARCHAR(100) NOT NULL DEFAULT ''`
        },
        {
            name: 'Add lender_phone to items table',
            sql: `ALTER TABLE items 
                  ADD COLUMN IF NOT EXISTS lender_phone VARCHAR(20) NOT NULL DEFAULT ''`
        },
        {
            name: 'Create notifications table',
            sql: `CREATE TABLE IF NOT EXISTS notifications (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                type VARCHAR(50) NOT NULL,
                message TEXT NOT NULL,
                related_id INT,
                is_read BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )`
        }
    ];

    let completed = 0;
    let errors = 0;

    migrations.forEach((migration, index) => {
        // MySQL doesn't support IF NOT EXISTS for ALTER TABLE, so we'll use a different approach
        let sql = migration.sql;
        
        // For ALTER TABLE, check if column exists first
        if (sql.includes('ADD COLUMN IF NOT EXISTS')) {
            const columnName = sql.match(/ADD COLUMN IF NOT EXISTS (\w+)/)[1];
            const tableName = sql.match(/ALTER TABLE (\w+)/)[1];
            
            // Check if column exists
            connection.query(
                `SELECT COUNT(*) as count 
                 FROM INFORMATION_SCHEMA.COLUMNS 
                 WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
                [config.database.database, tableName, columnName],
                (err, results) => {
                    if (err) {
                        console.error(`❌ Error checking column ${columnName}:`, err.message);
                        errors++;
                        completed++;
                        if (completed === migrations.length) {
                            finishMigration();
                        }
                        return;
                    }

                    if (results[0].count === 0) {
                        // Column doesn't exist, add it
                        const alterSql = sql.replace(' IF NOT EXISTS', '');
                        connection.query(alterSql, (err) => {
                            if (err) {
                                // Check if it's because column already exists (race condition)
                                if (err.code === 'ER_DUP_FIELDNAME') {
                                    console.log(`✓ ${migration.name} (already exists)`);
                                } else {
                                    console.error(`❌ ${migration.name}:`, err.message);
                                    errors++;
                                }
                            } else {
                                console.log(`✓ ${migration.name}`);
                            }
                            completed++;
                            if (completed === migrations.length) {
                                finishMigration();
                            }
                        });
                    } else {
                        console.log(`✓ ${migration.name} (already exists)`);
                        completed++;
                        if (completed === migrations.length) {
                            finishMigration();
                        }
                    }
                }
            );
        } else {
            // For CREATE TABLE, just execute
            connection.query(sql, (err) => {
                if (err) {
                    if (err.code === 'ER_TABLE_EXISTS_ERROR') {
                        console.log(`✓ ${migration.name} (already exists)`);
                    } else {
                        console.error(`❌ ${migration.name}:`, err.message);
                        errors++;
                    }
                } else {
                    console.log(`✓ ${migration.name}`);
                }
                completed++;
                if (completed === migrations.length) {
                    finishMigration();
                }
            });
        }
    });

    function finishMigration() {
        console.log('\n' + '='.repeat(50));
        if (errors === 0) {
            console.log('✅ Database migration completed successfully!');
            console.log('\nYou can now restart your server: npm start');
        } else {
            console.log(`⚠️  Migration completed with ${errors} error(s)`);
            console.log('Please check the errors above and fix them manually if needed.');
        }
        connection.end();
    }
});

