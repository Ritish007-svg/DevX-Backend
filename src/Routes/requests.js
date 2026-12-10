const express=require('express')
const connectionReq=express.Router();
const {cookieChecker}=require("../../MiddleWares/JWTcookie");
const connection=require("../models/connectionreq");
const { run: sendEmail } = require("../helpers/sendEmail");
// New: imports the function that builds the verification email
const { verificationEmail } = require("../helpers/emailTemplate");

const {User}=require("../models/users");
//sendingConnectionReq
connectionReq.post("/connection",cookieChecker,(req,res)=>
{
const user=req.userdata;
res.send(user.firstName+" sent the connection request!!!!")
})


// New: temporary test route that sends one email to your verified address

  connectionReq.get("/email/test", async (req, res) => {
  // New: catches AWS errors so they show up as a message instead of crashing the route
  try {
    // New: builds the email using a fake code and the logged-in user's first name
    const content = verificationEmail({ name: "Ritish", code: "123456" });
    // New: sends to your verified sender address, because in sandbox mode the receiver must be verified too
    const result = await sendEmail(process.env.SES_FROM_EMAIL, content);
    // New: run returns rejected-email errors instead of throwing them, so we check for that here
    if (result instanceof Error) {
      return res.status(500).send("SES rejected: " + result.message);
    }
    // New: confirms that AWS accepted the email
    res.send("Email sent, check your inbox");
  } catch (err) {
    // New: shows any other error, like a wrong key or region
    res.status(500).send("Error: " + err.message);
  }
});



//Ignored or Interested

connectionReq.post("/request/send/:status/:toUserId",cookieChecker,async(req,res)=>
{
  try{
const fromUserId=req.userdata._id;
const toUserId=req.params.toUserId;
const status=req.params.status;

const isAllowed=["Interested","Ignored"];
if(!isAllowed.includes(status))
{
  throw new Error("Invalid status!!!!");
}

const checkConnection=await connection.findOne({
  $or:[
    {fromUser:fromUserId,toUser:toUserId},
    {fromUser:toUserId,toUser:fromUserId}
  ]
});

if(checkConnection)
{
  return res.status(404).send("Connection link already exists between the users!!!!")
}

const validToUser=await User.findById(toUserId);
if(!validToUser)
{
  throw new Error("Reciever is dead!!!");
}



const ConnectionReq=new connection({
   fromUser: fromUserId,
  toUser: toUserId,
  status
});

const data=await ConnectionReq.save();

res.json({
  message:`${req.userdata.firstName} is ${status} in ${validToUser.firstName}`,
  data:data
})
  }
  catch(err)
  {
    res.status(404).send(err.message);
  }

})


//Only if Interetsed then accepted or rejected
connectionReq.post("/request/review/:status/:requestId",cookieChecker,async(req,res)=>
{
  

  // Validate the status 
  // LoggedIn User 
  // Ritish-->Other person
  // status Interested 
  // request Id valid\
try{
  const {requestId}=req.params;
  // Normalize case so "accepted" / "ACCEPTED" -> "Accepted"
  const raw=req.params.status;
  const status=raw.charAt(0).toUpperCase()+raw.slice(1).toLowerCase();
  const LoggedIn=req.userdata;
  const allowedStatus=["Accepted","Rejected"];
  if(!allowedStatus.includes(status))
  {
    throw new Error("Invalid request!!!!");
  }

  const validConnection=await connection.findOne({
    _id:requestId,
    toUser:LoggedIn._id,
    status:"Interested"
  })

  if(!validConnection)
  {
    const any=await connection.findById(requestId);
    let reason="No connection exists with this id.";
    if(any)
    {
      if(String(any.toUser)!==String(LoggedIn._id))
        reason=`You are not the receiver. This request is for toUser=${any.toUser}, but you are logged in as ${LoggedIn._id}. Log in as the receiver.`;
      else
        reason=`Status is "${any.status}", not "Interested".`;
    }
    return res.status(404).send("Connection Invalid: "+reason);
  }

  validConnection.status=status;
  const data=await validConnection.save();
  res.json({
    message:"Connection request "+status,
    data:data
  })
}
  catch(err)
  {
      res.status(404).send(err.message);
  }
})

module.exports=connectionReq;