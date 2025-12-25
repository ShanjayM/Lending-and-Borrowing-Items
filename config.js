// Database Configuration
// Set password to empty string '' if you don't have a MySQL password
module.exports = {
    database: {
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '1234', // No password by default
        database: process.env.DB_NAME || 'item_sharing_db'
    },
    server: {
        port: process.env.PORT || 3000
    }
};

