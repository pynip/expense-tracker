const router = require('express').Router();
const auth = require('../middleware/auth');
const { exportCSV, exportExcel } = require('../controllers/exportController');

router.use(auth);
router.get('/expenses.csv', exportCSV);
router.get('/expenses.xlsx', exportExcel);

module.exports = router;
