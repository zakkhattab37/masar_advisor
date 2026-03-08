const { pool } = require('../config/db');

exports.getStats = async (req, res) => {
               try {
                              const usersCount = await pool.query('SELECT COUNT(*) FROM users');
                              const routesCount = await pool.query('SELECT COUNT(*) FROM routes');
                              const searchesCount = await pool.query('SELECT COUNT(*) FROM search_history');
                              const savedPlacesCount = await pool.query('SELECT COUNT(*) FROM saved_places');

                              res.json({
                                             totalUsers: parseInt(usersCount.rows[0].count),
                                             totalRoutes: parseInt(routesCount.rows[0].count),
                                             totalSearches: parseInt(searchesCount.rows[0].count),
                                             totalSavedPlaces: parseInt(savedPlacesCount.rows[0].count),
                              });
               } catch (err) {
                              console.error(err);
                              res.status(500).json({ error: 'Server error' });
               }
};

exports.getRoutes = async (req, res) => {
               try {
                              const result = await pool.query('SELECT * FROM routes ORDER BY id ASC');
                              res.json(result.rows);
               } catch (err) {
                              console.error(err);
                              res.status(500).json({ error: 'Server error' });
               }
};

exports.createRoute = async (req, res) => {
               const { name, type, status } = req.body;

               if (!name || !type) {
                              return res.status(400).json({ error: 'Name and type are required' });
               }

               try {
                              const result = await pool.query(
                                             'INSERT INTO routes (name, type, status) VALUES ($1, $2, $3) RETURNING *',
                                             [name, type, status || 'active']
                              );
                              res.status(201).json(result.rows[0]);
               } catch (err) {
                              console.error(err);
                              res.status(500).json({ error: 'Server error' });
               }
};

exports.updateRoute = async (req, res) => {
               const { id } = req.params;
               const { name, type, status } = req.body;

               try {
                              // Ideally, build query dynamically, but for now assuming all fields can be updated
                              const result = await pool.query(
                                             'UPDATE routes SET name = COALESCE($1, name), type = COALESCE($2, type), status = COALESCE($3, status) WHERE id = $4 RETURNING *',
                                             [name, type, status, id]
                              );

                              if (result.rows.length === 0) {
                                             return res.status(404).json({ error: 'Route not found' });
                              }

                              res.json(result.rows[0]);
               } catch (err) {
                              console.error(err);
                              res.status(500).json({ error: 'Server error' });
               }
};

exports.deleteRoute = async (req, res) => {
               const { id } = req.params;
               try {
                              const result = await pool.query('DELETE FROM routes WHERE id = $1 RETURNING *', [id]);

                              if (result.rows.length === 0) {
                                             return res.status(404).json({ error: 'Route not found' });
                              }

                              res.json({ message: 'Route deleted' });
               } catch (err) {
                              console.error(err);
                              res.status(500).json({ error: 'Server error' });
               }
};

exports.getUsers = async (req, res) => {
               try {
                              const result = await pool.query('SELECT id, name, email, role, created_at FROM users ORDER BY id ASC');
                              res.json(result.rows);
               } catch (err) {
                              console.error(err);
                              res.status(500).json({ error: 'Server error' });
               }
};
