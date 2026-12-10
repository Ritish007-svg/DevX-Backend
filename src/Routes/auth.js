const express=require('express')
const authRouter=express.Router();
const bcrypt=require('bcrypt')
const {validateSignup}=require('../helpers/validators')
const {User}=require("../models/users");
const jwt=require("jsonwebtoken")
const isProd = process.env.NODE_ENV === "production";

const crypto=require("crypto");
const { run: sendEmail } = require("../helpers/sendEmail");
const { verificationEmail } = require("../helpers/emailTemplate");


authRouter.post("/signup",async(req,res)=>
{
  try{
    validateSignup(req);

    const user= new User(req.body);
    user.password=await bcrypt.hash(req.body.password,10);
    user.isEmailVerified=false;

    const code=String(crypto.randomInt(100000, 1000000));

    user.emailCodeHash=await bcrypt.hash(code,10);

    user.emailCodeExpires = new Date(Date.now() + 10 * 60 * 1000);

    const savedUser=await user.save();

    console.log("saved isEmailVerified:", savedUser.isEmailVerified);

   const content=verificationEmail({ name: savedUser.firstName, code });
    

    let emailSent=true;

    try{

     const result=await sendEmail(savedUser.emailId,content);

      if(result instanceof Error)
      {
        emailSent=false;
        console.log(`BREVO rejceted, ${result.message}`);
      }
    }
    catch(mailErr)
    {
      // New: covers other failures like a wrong key or region
      emailSent = false;
      console.log("Email error:", mailErr.message);
    }

    res.status(200).json({
      message:emailSent?"Account created. We sent a 6-digit code to your email.":"Account created, but we couldn't send the code. Please use resend.",

      emailSent,
    })
  }
 catch (err) {
    console.log(err);
    // Same as before: MongoDB's code for "this email already exists"
    if (err.code === 11000) {
      return res.status(400).json({ message: "This email is already registered." });
    }
    res.status(400).json({ message: err.message });
  }
})

//verify-email
authRouter.post("/verify-email",async(req,res)=>
{
try{
const {emailId,code}=req.body;

if(!emailId||!code)
{
  return res.status(400).json({ message: "Email and code are required." });
}

const user=await User.findOne({emailId:String(emailId).toLowerCase().trim()}).select("+emailCodeHash +emailCodeExpires");

if(!user)
{
   return res.status(400).json({ message: "Invalid or expired code." });
}



if(user.isEmailVerified)
{
  
return res.status(400).json({ message: "Please Login You have already signed up" });
}



if (!user.emailCodeHash || !user.emailCodeExpires || user.emailCodeExpires < new Date()) {
      return res.status(400).json({ message: "Invalid or expired code." });
    }

    // New: temporary reply, Step B and Step C will replace this line
    const isMatch=await bcrypt.compare(String(code).trim(),user.emailCodeHash);

       if (!isMatch) {
      return res.status(400).json({ message: "Invalid or expired code." });
    }

    
       user.isEmailVerified=true;

       user.emailCodeHash=undefined;

       user.emailCodeExpires=undefined;

       await user.save();

       const token= await user.getJWT();

       res.cookie("Token",token,{
          expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
       })

       const {password:pass,...userWithoutPassword}=user.toObject();
        res.status(200).json(userWithoutPassword);
}
catch(err)
{
res.status(400).json({ message: err.message });
}
})

//resend-route

authRouter.post("/resend-code", async (req, res) => {
  try{
    const { emailId } = req.body;

    if (!emailId) {
      return res.status(400).json({ message: "Email is required." });
    }

     const user=await User.findOne({emailId:String(emailId).toLowerCase().trim()}).select("+emailCodeHash +emailCodeExpires");

     if(!user||user.isEmailVerified) //why did u put user.isemailverified check in here?
     {
     return res.status(200).json({ message: "If this email needs verification, a new code has been sent." });
     }

      // stores the sendt time of code which is expiry time minus 10 minutes (the original time when the code was sent)
    const sentAt = user.emailCodeExpires.getTime() - 10 * 60 * 1000;
    //  counts how many seconds have passed since that moment
    const secondsSinceSent = (Date.now() - sentAt) / 1000;
    // Changed: if less than 60 seconds have passed, refuse and tell the user to wait
    if (secondsSinceSent < 60) {
      return res.status(429).json({ message: "Please wait a minute before asking for a new code." });
    }

    const code=String(crypto.randomInt(100000, 1000000));
    user.emailCodeHash=await bcrypt.hash(code,10);
    user.emailCodeExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    const content=verificationEmail({ name: user.firstName, code });
    try{
      await sendEmail(user.emailId,content);
    }
    catch(mailerr)
    {
       console.log("Resend email error:", mailerr.message);
     return res.status(500).json({ message: "Failed to send email. Please try again later." });
    }

    res.status(200).json({ message: "A new verification code has been sent to your email." });

  }
  catch(err)
  {
    return res.status(500).json({ message: "Something went wrong. Please try again later." });
  }
});

//login
authRouter.post("/login",async(req,res)=>
{
  try{
  const {emailId,password}=req.body;
  if(!emailId || !password)
  {
    return res.status(400).json({ message: "Please enter email and password." });
  }

  const check=await User.findOne({emailId}).select("+password");

  if(!check)
  {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  
  const ispasswordValid=await check.validatePassword(password)


    if (!ispasswordValid) {
   return res.status(401).json({ message: "Invalid email or password." });
    }


    // blocks login if the email isn't verified yet, and this runs only after the password was correct
     if (!check.isEmailVerified) {
      // New: 403 means "not allowed", and no cookie is set, so the user stays logged out
      return res.status(403).json({
        // New: the message the frontend can show
        message: "Please verify your email first.",
        // New: a flag the frontend can read to show the code box and a Resend button
        needsVerification: true,
      });
    }

  // don't send password back, even hashed
  const {password:pass,...UserWithoutPassword}=check.toObject();

  const token=await check.getJWT();
  

  res.cookie("Token",token,
    { expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
      httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax",
    }
    
  )
  


    res.send(UserWithoutPassword)
  }
  catch(err)
  {
    console.error(err);
  res.status(500).json({ message: "Something went wrong. Try again." });
  }
})

authRouter.post("/logout", async (req, res) => {
  // Default message, used if we can't find the user
  let message = "Logged out Successfully!!!";

  // Try to get the user's name for the message. If the token is bad, ignore it
  try {
    const token = req.cookies.Token;
    if (token) {
      const verify = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(verify._id);
      if (user) {
        message = `${user.firstName} has logged out successfully!!!!!`;
      }
    }
  } catch (err) {
    // Ignore the error: we still want to clear the cookie below
  }

  // Always clear the cookie, no matter what happened above
  res.clearCookie("Token");
  res.send(message);
});

module.exports=authRouter;