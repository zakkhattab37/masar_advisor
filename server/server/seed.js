const { pool } = require('./src/config/db');
const bcrypt = require('bcrypt');

const seedAdmin = async () => {
               try {
                              const email = 'admin@masar.com';
                              const password = 'adminpassword';
                              const hashedPassword = await bcrypt.hash(password, 10);

                              // Check if admin exists
                              const userCheck = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
                              if (userCheck.rows.length > 0) {
                                             console.log('Admin user already exists');
                                             return;
                              }

                              // Insert admin
                              const result = await pool.query(
                                             'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, email, role',
                                             ['Admin User', email, hashedPassword, 'admin']
                              );
                              console.log('Admin user created successfully:', result.rows[0]);
               } catch (err) {
                              console.error('Error seeding admin user:', err);
               } finally {
                              pool.end();
               }
};

seedAdmin();
