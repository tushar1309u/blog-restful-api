const express=require("express");
const bodyParser=require("body-parser");
const dotenv=require("dotenv");
const morgan =require("morgan");

dotenv.config();

const connectionmongodb=require("./Init/mongodb")
const{authRoute,categoryRoute, fileRoute,postRoute}=require("./routes")
const{errorHandler}=require("./middlewares")
const notFound=require("./controllers/notfound")


//init app
const app=express();

//connect database
connectionmongodb();


//third party middleware
app.use(express.json({limit:"500mb"}));
app.use(bodyParser.urlencoded({limit:"500mb",extended:true}))
app.use(morgan("dev"))


//use route
app.use("/api/v1/auth",authRoute)
app.use("/api/v1/category",categoryRoute)
app.use("/api/v1/file",fileRoute)
app.use("/api/v1/posts",postRoute)

//not found route
app.use(notFound);

//error handler middlewarware
app.use(errorHandler);


module.exports=app;