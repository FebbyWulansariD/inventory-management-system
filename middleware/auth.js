const jwt = require('jsonwebtoken');

exports.verifyToken = (req, res, next) => {
    const token = req.cookies.token;
    if (!token) return res.redirect('/login');
    try {
        const decoded = jwt.verify(token, 'RAHASIA_NEGARA');
        req.user = decoded;
        next();
    } catch (err) {
        res.clearCookie('token');
        res.redirect('/login');
    }
};

exports.isManager = (req, res, next) => {
    if (req.user.role === 'manager') return next();
    res.status(403).send("Akses Ditolak: Hanya untuk Manager");
};