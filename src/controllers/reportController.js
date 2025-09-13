const Expense = require('../models/Expense');
const asyncHandler = require('../utils/asyncHandler');

exports.monthlySummary = asyncHandler(async (req, res) => {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const userId = req.user._id;

    const results = await Expense.aggregate([
        { $match: { user: userId, date: { $gte: new Date(`${year}-01-01`), $lt: new Date(`${year + 1}-01-01`) } } },
        {
            $group: {
                _id: { month: { $month: '$date' }, category: '$category' },
                total: { $sum: '$amount' },
            },
        },
        {
            $group: {
                _id: '$_id.month',
                categories: { $push: { category: '$_id.category', total: '$total' } },
                monthTotal: { $sum: '$total' },
            },
        },
        { $sort: { _id: 1 } },
    ]);

    const formatted = results.map((r) => ({
        month: r._id,
        total: r.monthTotal,
        byCategory: r.categories.reduce((acc, c) => {
            acc[c.category] = c.total;
            return acc;
        }, {}),
    }));

    res.json({ year, months: formatted });
});

exports.categoryBreakdown = asyncHandler(async (req, res) => {
    const { from, to } = req.query;
    const userId = req.user._id;
    const match = { user: userId };
    if (from || to) {
        match.date = {};
        if (from) match.date.$gte = new Date(from);
        if (to) match.date.$lte = new Date(to);
    }
    const results = await Expense.aggregate([
        { $match: match },
        { $group: { _id: '$category', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } },
    ]);
    res.json({
        range: { from: from || null, to: to || null },
        categories: results.map(r => ({ category: r._id, total: r.total })),
    });
});
