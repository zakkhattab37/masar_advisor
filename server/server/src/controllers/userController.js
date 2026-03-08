const { pool } = require('../config/db');

exports.getSavedPlaces = async (req, res) => {
               try {
                              const result = await pool.query(
                                             'SELECT * FROM saved_places WHERE user_id = $1 ORDER BY created_at DESC',
                                             [req.user.id]
                              );
                              res.json(result.rows);
               } catch (err) {
                              console.error(err);
                              res.status(500).json({ error: 'Server error' });
               }
};

exports.addSavedPlace = async (req, res) => {
               const { name, latitude, longitude, category } = req.body;

               if (!name || !latitude || !longitude) {
                              return res.status(400).json({ error: 'Name, latitude, and longitude are required' });
               }

               try {
                              const result = await pool.query(
                                             'INSERT INTO saved_places (user_id, name, latitude, longitude, category) VALUES ($1, $2, $3, $4, $5) RETURNING *',
                                             [req.user.id, name, latitude, longitude, category]
                              );
                              res.status(201).json(result.rows[0]);
               } catch (err) {
                              console.error(err);
                              res.status(500).json({ error: 'Server error' });
               }
};

exports.deleteSavedPlace = async (req, res) => {
               const { id } = req.params;

               try {
                              const result = await pool.query(
                                             'DELETE FROM saved_places WHERE id = $1 AND user_id = $2 RETURNING *',
                                             [id, req.user.id]
                              );

                              if (result.rows.length === 0) {
                                             return res.status(404).json({ error: 'Saved place not found or unauthorized' });
                              }

                              res.json({ message: 'Saved place deleted' });
               } catch (err) {
                              console.error(err);
                              res.status(500).json({ error: 'Server error' });
               }
};
