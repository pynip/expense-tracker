const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        amount: { type: Number, required: true, min: 0 },
        category: { type: String, required: true, trim: true, index: true },
        date: { type: Date, required: true, index: true },
        description: { type: String, trim: true },
        notes: { type: String, trim: true },
    },
    { timestamps: true }
);

expenseSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('Expense', expenseSchema);
