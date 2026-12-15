const cron= require("node-cron")
const ConnectionModel = require("../models/connectionreq.js");
const {startOfDay,endOfDay,subDays}=require("date-fns");
const {run:sendEmail}=require("./sendEmail")
const { buildDigestEmail } = require("./digestEmail");
const sendDailyDigest=async ()=>
{
  //send emails to users who have got connection requests the previous day 
  try{
    const pendingRequests=await ConnectionModel.find({
      status:"Interested",
      createdAt:{
       
        $gte: startOfDay(subDays(new Date(), 1)),

        $lte: endOfDay(subDays(new Date(), 1))
      }
    }).populate("fromUser toUser")

    // 4 requests come to the same toUser. The loop runs once, not 4 times. This is exactly what the Set is for.
    const listemails=[...new Set(
    pendingRequests.map((req) => req.toUser.emailId))];

    console.log("Cron ran. Requests found:", pendingRequests.length);
    //for every toUser counts the number of requests and then sends the email
    for(const emails of listemails){
      try{

        const requests=pendingRequests.filter((req)=>(req.toUser.emailId==emails))
        const senderNames = requests.map((req) => `${req.fromUser.firstName} ${req.fromUser.lastName}`);
  const { subject, html, text } = buildDigestEmail({ count: requests.length, senderNames });

        // send one email to this person and wait for Brevo's answer
        await sendEmail(emails, { subject, html, text });
    }
      catch(emailErr)
      {
            console.log(`Email failed for ${emails}:`, emailErr.message);
      }
    }
  }
  
  catch(err)
  {
    console.log(err);
  }
}

if (process.env.DISABLE_NODE_CRON !== "true") {
  // ADDED: same 8 AM Indian time schedule, now calling the function
  cron.schedule("0 8 * * *", sendDailyDigest, { timezone: "Asia/Kolkata" });
}

module.exports = { sendDailyDigest };