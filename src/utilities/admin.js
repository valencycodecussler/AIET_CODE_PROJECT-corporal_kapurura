const {User} = require('../models/users');

const isAdmin = async (req,res,next) => {
  try {
    if (!req.User || !req.User.id)
        return res.status(401).json({message:'Unauhtorized:Please log in.'});
  

const user = await User.findByPk(req.user.id);
if(!user || !Boolean(user.role)){
    return res.status(403).json({message:'Forbidden:Admins only'})
}
  }

 catch (error){
    console.log(error)
    }
    next();
}
module.exports = isAdmin;