const router = require('express').Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createExpenseSchema, updateExpenseSchema } = require('../validators/expenseValidators');
const {
    createExpense,
    getExpenses,
    getExpense,
    updateExpense,
    deleteExpense,
} = require('../controllers/expenseController');

router.use(auth);
router.route('/')
    .post(validate(createExpenseSchema), createExpense)
    .get(getExpenses);
router.route('/:id')
    .get(getExpense)
    .put(validate(updateExpenseSchema), updateExpense)
    .delete(deleteExpense);

module.exports = router;
