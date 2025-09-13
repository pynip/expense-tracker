const Expense = require('../models/Expense');
const asyncHandler = require('../utils/asyncHandler');
const dayjs = require('dayjs');

exports.createExpense = asyncHandler(async (req, res) => {
    // Validate category exists in user categories
    if (req.body.category && !req.user.categories.includes(req.body.category)) {
        return res.status(400).json({ message: 'Invalid category' });
    }
    const expense = await Expense.create({ ...req.body, user: req.user._id });
    res.status(201).json(expense);
});

exports.getExpenses = asyncHandler(async (req, res) => {
    const { page = 1, limit = 20, from, to, category } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const filter = { user: req.user._id };
    if (from || to) {
        filter.date = {};
        if (from) filter.date.$gte = dayjs(from).startOf('day').toDate();
        if (to) filter.date.$lte = dayjs(to).endOf('day').toDate();
    }
    if (category) filter.category = category;
    const [items, total] = await Promise.all([
        Expense.find(filter).sort({ date: -1 }).skip(skip).limit(parseInt(limit)),
        Expense.countDocuments(filter),
    ]);
    res.json({ items, page: parseInt(page), pages: Math.ceil(total / limit), total });
});

exports.getExpense = asyncHandler(async (req, res, next) => {
    const expense = await Expense.findOne({ _id: req.params.id, user: req.user._id });
    if (!expense) return next({ status: 404, message: 'Expense not found' });
    res.json(expense);
});

exports.updateExpense = asyncHandler(async (req, res, next) => {
    if (req.body.category && !req.user.categories.includes(req.body.category)) {
        return res.status(400).json({ message: 'Invalid category' });
    }
    const expense = await Expense.findOneAndUpdate(
        { _id: req.params.id, user: req.user._id },
        { $set: req.body },
        { new: true }
    );
    if (!expense) return next({ status: 404, message: 'Expense not found' });
    res.json(expense);
});

exports.deleteExpense = asyncHandler(async (req, res, next) => {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!expense) return next({ status: 404, message: 'Expense not found' });
    res.json({ message: 'Deleted' });
});
