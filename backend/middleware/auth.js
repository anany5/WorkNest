const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
    const authHeader = req.header('Authorization');
    if(!authHeader){
        return res.status(401).json({message: 'No Token, authorization denied'});
    }
    const token = authHeader.split(' ')[1];

    if(!token){
        return res.status(401).json({message: 'Token missing'});
    }

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id).select('-password');
        if(!req.user){
            return res.status(401).json({message: 'User not found'});
        }
        next();
    }catch(err){
        console.error(err);
        return res.status(401).json({message: 'Token is not valid'});
    }
}

module.exports = auth;