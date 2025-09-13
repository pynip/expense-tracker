const router = require('express').Router();
const auth = require('../middleware/auth');
const { monthlySummary, categoryBreakdown } = require('../controllers/reportController');

router.use(auth);
router.get('/monthly', monthlySummary);
router.get('/categories', categoryBreakdown);

module.exports = router;
