const Joi = require('joi');

const createExpenseSchema = Joi.object({
    amount: Joi.number().positive().precision(2).required(),
    category: Joi.string().min(2).max(50).required(),
    date: Joi.date().required(),
    description: Joi.string().allow('', null),
    notes: Joi.string().allow('', null),
});

const updateExpenseSchema = Joi.object({
    amount: Joi.number().positive().precision(2),
    category: Joi.string().min(2).max(50),
    date: Joi.date(),
    description: Joi.string().allow('', null),
    notes: Joi.string().allow('', null),
}).min(1);

module.exports = { createExpenseSchema, updateExpenseSchema };
