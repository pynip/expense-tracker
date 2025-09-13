const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const asyncHandler = require('../utils/asyncHandler');

exports.register = asyncHandler(async (req, res, next) => {
    const { name, email, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return next({ status: 400, message: 'Email already registered' });
    const user = await User.create({ name, email, password });
    const token = generateToken(user._id);
    res.status(201).json({
        token,
        user: { id: user._id, name: user.name, email: user.email, categories: user.categories },
    });
});

exports.login = asyncHandler(async (req, res, next) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
        return next({ status: 401, message: 'Invalid credentials' });
    }
    const token = generateToken(user._id);
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, categories: user.categories } });
});

exports.me = asyncHandler(async (req, res) => {
    res.json({ user: { id: req.user.id, name: req.user.name, email: req.user.email, categories: req.user.categories } });
});
