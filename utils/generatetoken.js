const jwt=require("jsonwebtoken");
const {jwt_secret}=require("../config/keys")

const generateToken=(user)=>{
    const token=jwt.sign({_id:user._id,name:user.name,email:user.email,role:user.role},jwt_secret,{expiresIn:"7d"})
    return token

}
module.exports=generateToken