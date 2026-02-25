const { pool } = require('../config/db');

exports.searchRoute = async (req, res) => {
               const { origin, destination } = req.body;

               if (!origin || !destination) {
                              return res.status(400).json({ error: 'Origin and destination are required' });
               }

               try {
                              // Log search history
                              await pool.query(
                                             'INSERT INTO search_history (user_id, origin, destination) VALUES ($1, $2, $3)',
                                             [req.user.id, origin, destination]
                              );

                              // Mock Route Results
                              const mockRoutes = [
                                             {
                                                            id: 1,
                                                            type: 'Fastest',
                                                            duration: '45 mins',
                                                            cost: '10 EGP',
                                                            steps: ['Metro Line 1', 'Bus 202']
                                             },
                                             {
                                                            id: 2,
                                                            type: 'Cheapest',
                                                            duration: '60 mins',
                                                            cost: '5 EGP',
                                                            steps: ['Bus 100', 'Walking']
                                             }
                              ];

                              res.json(mockRoutes);
               } catch (err) {
                              console.error(err);
                              res.status(500).json({ error: 'Server error' });
               }
};

exports.getRecentSearches = async (req, res) => {
               try {
                              const result = await pool.query(
                                             'SELECT * FROM search_history WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10',
                                             [req.user.id]
                              );
                              res.json(result.rows);
               } catch (err) {
                              console.error(err);
                              res.status(500).json({ error: 'Server error' });
               }
};
