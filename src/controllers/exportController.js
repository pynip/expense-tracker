const Expense = require('../models/Expense');
const asyncHandler = require('../utils/asyncHandler');
const dayjs = require('dayjs');
const { Parser } = require('json2csv');
const ExcelJS = require('exceljs');

function buildFilter(query, userId) {
    const { from, to, category } = query;
    const filter = { user: userId };
    if (from || to) {
        filter.date = {};
        if (from) filter.date.$gte = dayjs(from).startOf('day').toDate();
        if (to) filter.date.$lte = dayjs(to).endOf('day').toDate();
    }
    if (category) filter.category = category;
    return filter;
}

exports.exportCSV = asyncHandler(async (req, res) => {
    const filter = buildFilter(req.query, req.user._id);
    const expenses = await Expense.find(filter).sort({ date: 1 });
    const data = expenses.map((e) => ({
        date: dayjs(e.date).format('YYYY-MM-DD'),
        amount: e.amount,
        category: e.category,
        description: e.description || '',
        notes: e.notes || '',
    }));
    const parser = new Parser({ fields: ['date', 'amount', 'category', 'description', 'notes'] });
    const csv = parser.parse(data);
    res.header('Content-Type', 'text/csv');
    res.attachment('expenses.csv');
    return res.send(csv);
});

exports.exportExcel = asyncHandler(async (req, res) => {
    const filter = buildFilter(req.query, req.user._id);
    const expenses = await Expense.find(filter).sort({ date: 1 });
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Expenses');
    sheet.columns = [
        { header: 'Date', key: 'date', width: 15 },
        { header: 'Amount', key: 'amount', width: 10 },
        { header: 'Category', key: 'category', width: 20 },
        { header: 'Description', key: 'description', width: 30 },
        { header: 'Notes', key: 'notes', width: 30 },
    ];
    expenses.forEach((e) => {
        sheet.addRow({
            date: dayjs(e.date).format('YYYY-MM-DD'),
            amount: e.amount,
            category: e.category,
            description: e.description || '',
            notes: e.notes || '',
        });
    });
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="expenses.xlsx"');
    await workbook.xlsx.write(res);
    res.end();
});
