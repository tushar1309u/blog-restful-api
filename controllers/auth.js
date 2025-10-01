const{user,File}=require("../models")
const hashPassword=require("../utils/hashpassword")
const comparePassword=require("../utils/comparePassword")
const generateToken=require("../utils/generatetoken")
const generateCode=require("../utils/generateCode")
const sendEmail=require("../utils/sendEmail")


const signup=async(req,res,next)=>{
    try {
        
        const{name,email,password,role}=req.body;
        
        const isEmailExist=await user.findOne({email});
        if(isEmailExist){
            res.code=400;
            throw new Error("email already exist")
        }
        const hashedPassword=await hashPassword(password)

        const newUser=new user({name,email,password:hashedPassword,role})
        await newUser.save();
        
        res.status(201).json({code:201,status:true,message:"user registered successfully"})
    } catch (error) {
        next(error)
    }

}

const signin=async(req,res,next)=>{
    try {
        const {email,password}=req.body;
        const userone=await user.findOne({email});
        if(!userone){
            res.code=401;
            throw new Error("invalid credentials")
        }
        const match=await comparePassword(password,userone.password);
        if(!match){
            res.code=401;
            throw new Error("invalid credentials")
        }
        const token=generateToken(userone)
        res.status(200).json({code:200,status:true,message:"user sign in successful",data:{token}})
    } catch (error) {
        next(error)
    }
}

const verifyCode=async(req,res,next)=>{
    try {
        const {email}=req.body;
        const userone=await user.findOne({email});
        if(!userone){
            res.code=404;
            throw new Error("user not found")
        }
        //userone.isVerified === true is same as userone.isVerified
        if(userone.isVerfied){
            res.code=400;
            throw new Error("user already verified")
        }
        const code=generateCode(6);
        userone.verificationCode=code;
        await userone.save()
        // send email 
        await sendEmail({
            emailTo:userone.email,
            subject:"email verification code",
            code,
            content:"verify your account"
        })

        res.status(200).json({code:200,status:true,message:"user verification code sent successfully"})
    } catch (error) {
        next(error)
    }
}
const verifyUser=async(req,res,next)=>{
    try {
        const{email,code}=req.body;

        const userone=await user.findOne({email});
        if(!userone){
            res.code=404;
            throw new Error("user not found")
        }
        if(userone.verificationCode !==code){
            res.code=400;
            throw new Error("Invalid code")
        }

        userone.isVerified=true;
        userone.verificationCode=null;
        await userone.save();

        res.status(200).json({code:200,status:true,message:"user verified successfully"});
        
    } catch (error) {
        next(error)
    }
}
const forgotPasswordCode=async(req,res,next)=>{
    try{
        const{email}=req.body;

        const userone=await user.findOne({email});
        if(!userone){
            res.code=404;
            throw new Error("user not found")
        }

        const code=generateCode(6);
        userone.forgotPasswordCode=code;
        await userone.save();

        await sendEmail({
            emailTo:userone.email,
            subject:"forgot password code",
            code,
            content:"change your password"
        })

        res.status(200).json({code:200,status:true,message:"forgot password code sent successfully"})


    }catch(error){
        next(error)
    }
}


const recoverPassword=async(req,res,next)=>{
    try{
        const{email,code,password}=req.body;

        const userone=await user.findOne({email});

        if(!userone){
            res.code=400;
            throw new Error("User not found")
        }
        if(userone.forgotPasswordCode !== code){
            res.code=400;
            throw new Error("Invalid code")
        }
        const hashedPassword=await hashPassword(password);
        userone.password=hashedPassword
        userone.forgotPasswordCode=null;
        await userone.save()

        res.status(200).json({code:200,status:true,message:"Password recovered successfully"})
    }catch(error){
        next(error)
    }
}
const changePassword=async(req,res,next)=>{
    try{
        const {oldPassword,newPassword}=req.body;
        const {_id}=req.user;
        const userone=await user.findById(_id);
        if(!userone){
            res.code=404;
            throw new Error("User not found")
        }
        const match=await comparePassword(oldPassword,userone.password);
        if(!match){
            res.code=400;
            throw new Error("Old Password doesnt match")
        }
        if(oldPassword===newPassword){
            res.code=400;
            throw new Error("you are providing old password");
        }
        const hashedPassword=await hashPassword(newPassword);
        userone.password=hashedPassword;
        await userone.save();
        res.status(200).json({code:200,status:true,message:"password changed successfully"})
        res.json(req.user);

    }catch(error){
        next(error)
    }
}
const updateProfile=async(req,res,next)=>{
    try{
        const{_id}=req.user;
        const{name,email,profilePic}=req.body || {}

        const userone=await user.findById(_id).select("-password -verificationCode -forgotPasswordCode");
        if(!userone){
            res.code=404;
            throw new Error("user not found")
        }
        if(email){
            const isUserExist=await user.findOne({email});
            if(isUserExist && isUserExist.email=== email && String(user._id)!==String(isUserExist._id)){
                res.code=400;
                throw new Error("email already exist")
            }
        }
        if(profilePic){
            const file=await File.findById(profilePic);
            if(!file){
                res.code=404;
                throw new Error("File not found")
            }
        }
        userone.name=name? name:userone.name;
        userone.email=email?  email:userone.email;
        userone.profilePic=profilePic;

        if(email){
            userone.isVerified=false
        }
        await userone.save();

        res.status(200).json({code:200,status:true,message:"User profile updated successfully",data:{userone}})

    }catch(error){
        next(error)
    }
}
const currentUser=async(req,res,next)=>{
    try{
        const {_id}=req.user;

        const userone=await user.findById(_id).select("-password -verificationCode -forgotPasswordCode").populate("profilePic");
        if(!userone){
            res.code=404;
            throw new Error("user not found")
        }
        res.status(200).json({code:200,status:true,message:"Get current user successfully",data:{userone}})

    }catch(error){
        next(error)
    }
}
module.exports={signup,signin,verifyCode,verifyUser,forgotPasswordCode,recoverPassword,changePassword,updateProfile,currentUser};