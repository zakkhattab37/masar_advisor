const app = require('./src/app');
const { pool } = require('./src/config/db');

const PORT = process.env.PORT || 5000;

// Test DB connection before starting server
pool.query('SELECT NOW()', (err, res) => {
               if (err) {
                              console.error('Error connecting to database:', err);
                              process.exit(1);
               } else {
                              console.log('Database connected successfully');
                              app.listen(PORT, () => {
                                             console.log(`Server running on port ${PORT}`);
                              });
               }
});
