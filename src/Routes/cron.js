const express=require('express')

const {sendDailyDigest}=require("../helpers/cronJobs");

const cronRouter=express.Router();

cronRouter.get("/cron/ping", (req, res) => {
  // reply "ok" so the outside service knows the server is awake
  res.send("ok");
});

cronRouter.get("/cron/daily-digest", (req, res) => {
  //  refuse if no secret is set on the server, or if the visitor's secret doesn't match
  if (!process.env.CRON_SECRET || req.headers["x-cron-secret"] !== process.env.CRON_SECRET) {
    return res.status(401).send("Unauthorized");
  }
  // start the job, without waiting for it to finish
  sendDailyDigest();
  // reply straight away, so the outside service doesn't time out while emails are being sent
  res.send("Digest started");
});


module.exports = cronRouter;