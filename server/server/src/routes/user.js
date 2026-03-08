const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);

router.get('/saved-places', userController.getSavedPlaces);
router.post('/saved-places', userController.addSavedPlace);
router.delete('/saved-places/:id', userController.deleteSavedPlace);

module.exports = router;
