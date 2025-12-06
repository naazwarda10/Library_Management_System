const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req,res,next)=>{
  const header = req.headers.authorization;
  if(!header) return res.status(401).json({msg:'No token'});
  const token = header.split(' ')[1];
  try{
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(payload.id).select('-password');
    next();
  } catch(err){
    return res.status(401).json({msg:'Token invalid'});
  }
}

exports.adminOnly = (req,res,next)=>{
  if(req.user?.role !== 'admin') return res.status(403).json({msg:'Admin only'});
  next();
}
