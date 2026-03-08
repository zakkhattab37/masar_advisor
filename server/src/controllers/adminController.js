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

exports.deleteUser = async (req, res) => {
  const { id } = req.params;
  // Prevent deleting yourself
  if (parseInt(id) === req.user.id) {
    return res.status(400).json({ error: 'You cannot delete your own account' });
  }
  try {
    const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, email, role } = req.body;
  try {
    const result = await pool.query(
      'UPDATE users SET name = COALESCE($1, name), email = COALESCE($2, email), role = COALESCE($3, role) WHERE id = $4 RETURNING id, name, email, role, created_at',
      [name || null, email || null, role || null, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getActivity = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT * FROM (
        SELECT
          sh.id,
          u.name AS user_name,
          'search' AS type,
          sh.origin || ' → ' || sh.destination AS detail,
          sh.created_at
        FROM search_history sh
        LEFT JOIN users u ON u.id = sh.user_id

        UNION ALL

        SELECT
          sp.id,
          u.name AS user_name,
          'saved_place' AS type,
          sp.name AS detail,
          sp.created_at
        FROM saved_places sp
        LEFT JOIN users u ON u.id = sp.user_id

        UNION ALL

        SELECT
          u.id,
          u.name AS user_name,
          'registration' AS type,
          'New account created' AS detail,
          u.created_at
        FROM users u
      ) AS events
      ORDER BY created_at DESC
      LIMIT 10
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
