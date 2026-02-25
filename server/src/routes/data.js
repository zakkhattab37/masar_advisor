const express = require('express');
const router = express.Router();
const dataController = require('../controllers/dataController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);

router.post('/search', dataController.searchRoute);
router.get('/recent-searches', dataController.getRecentSearches);

module.exports = router;
