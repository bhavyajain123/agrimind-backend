import cors from "cors";
import env from "./environment.js";

const allowedOrigins=[env.CLIENT_URL,];
const corsOptions={
    origin:(origin, callback)=>{
        if(!origin){
            return callback(null,true);
        }
        if(allowedOrigins.includes(origin)){
            return callback(null,true);
        }
        return callback(new Error("origin not allowed CORS"));
    },
    credentials:true,
    methods:["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
    allowedHeaders:["Content-Type","Authorization"],
};
const corsMiddleware= cors(corsOptions);

export default corsMiddleware;
