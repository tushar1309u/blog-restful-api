const mongoose=require("mongoose")
const {connectionUrl}=require("../config/keys")
const connectionMongodb=async()=>{
    try {
        await mongoose.connect(connectionUrl);
        console.log("database connection successfull");
        
    } catch (error) {
        console.log(error.message);
        
    }
}
module.exports=connectionMongodb