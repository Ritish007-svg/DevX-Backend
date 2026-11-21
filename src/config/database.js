const mongoose=require("mongoose");

const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);




const connect=async()=>
{
  // CHANGED: reads the connection string from .env instead of having the password written in the code
await mongoose.connect(process.env.MONGO_URI);
};



module.exports={connect};



