const { pool } = require('../config/db');

// ── helpers ──────────────────────────────────────────────────
function buildRoutes(origin, destination) {
  return [
    {
      id:         1,
      type:       'Fastest',
      rank:       'fastest',
      durationMin: 28,
      costEGP:    14,
      transfers:  1,
      modes:      ['metro', 'bus'],
      origin,
      destination,
      steps: [
        { type: 'depart',   from: origin,         instruction: `Start at ${origin}` },
        { type: 'metro',    from: origin,          to: 'Tahrir Square',       vehicle: 'Metro Line 2', line: 'Line 2 — Shobra ↔ El-Mounib',   instruction: 'Board Metro Line 2 towards Shobra', stops: 3, durationMin: 10 },
        { type: 'transfer', at: 'Tahrir Square',   from: 'Tahrir Metro',      to: 'Tahrir Bus Stop',   instruction: 'Walk ~2 min to bus stop' },
        { type: 'bus',      from: 'Tahrir Square', to: destination,           vehicle: 'Bus 80',        line: 'Route 80 — Tahrir ↔ Nasr City', instruction: 'Take Bus 80', stops: 7, durationMin: 18 },
        { type: 'arrive',   to: destination,       instruction: `Arrive at ${destination}` },
      ],
    },
    {
      id:         2,
      type:       'Balanced',
      rank:       'balanced',
      durationMin: 35,
      costEGP:    9,
      transfers:  1,
      modes:      ['metro', 'microbus'],
      origin,
      destination,
      steps: [
        { type: 'depart',    from: origin,         instruction: `Start at ${origin}` },
        { type: 'metro',     from: origin,          to: 'Heliopolis',         vehicle: 'Metro Line 1', line: 'Line 1 — Helwan ↔ New El-Marg', instruction: 'Board Metro Line 1 towards New El-Marg', stops: 6, durationMin: 18 },
        { type: 'transfer',  at: 'Heliopolis',      from: 'Heliopolis Metro', to: 'Microbus Terminal', instruction: 'Walk 4 min to microbus terminal' },
        { type: 'microbus',  from: 'Heliopolis',    to: destination,           vehicle: 'Microbus 901', line: 'Route 901', instruction: 'Take microbus towards destination', stops: 4, durationMin: 17 },
        { type: 'arrive',    to: destination,       instruction: `Arrive at ${destination}` },
      ],
    },
    {
      id:         3,
      type:       'Cheapest',
      rank:       'cheapest',
      durationMin: 50,
      costEGP:    6,
      transfers:  0,
      modes:      ['bus'],
      origin,
      destination,
      steps: [
        { type: 'depart', from: origin,       instruction: `Start at ${origin}` },
        { type: 'bus',    from: origin,        to: destination, vehicle: 'Bus 360', line: 'Route 360 — Direct', instruction: 'Take direct bus. No transfers needed.', stops: 19, durationMin: 50 },
        { type: 'arrive', to: destination,    instruction: `Arrive at ${destination}` },
      ],
    },
  ];
}

// ── POST /data/search ────────────────────────────────────────
exports.searchRoute = async (req, res) => {
  const { origin, destination } = req.body;
  if (!origin || !destination) {
    return res.status(400).json({ error: 'Origin and destination are required' });
  }

  try {
    // Save to search history
    await pool.query(
      'INSERT INTO search_history (user_id, origin, destination) VALUES ($1, $2, $3)',
      [req.user.id, origin, destination]
    );

    // Return rich structured routes
    res.json(buildRoutes(origin, destination));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// ── GET /data/recent-searches ────────────────────────────────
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
