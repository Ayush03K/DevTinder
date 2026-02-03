const express = require("express");
const { User, ConnectionRequest } = require("../config/schema");
const { userAuth } = require("../middlewares/auth");
const getuserRouter = express.Router();

getuserRouter.get("/user/requests", userAuth, async (req, res) => {
  try {
    const requests = await ConnectionRequest.find({
      touserid: req.userid,
      status: "interested",
    }).populate("fromuserid", ["firstName", "lastName"]);
    if (!requests) {
      res.status(200).send("No Requests Present!");
    }

    res.send(requests);
  } catch (err) {
    res.status(401).send("ERROR :" + err.message);
  }
});

getuserRouter.get("/user/connections", userAuth, async (req, res) => {
  try {
    const connections = await ConnectionRequest.find({
      $or: [
        { touserid: req.userid, status: "accepted" },
        { fromuserid: req.userid, status: "accepted" },
      ],
    });
    res.send(connections);
  } catch (err) {
    res.send("ERROR :" + err.message);
  }
});

getuserRouter.get("/feed", userAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const connections = await ConnectionRequest.find({
      $or: [{ touserid: req.userid }, { fromuserid: req.userid }],
    }).select("touserid");

    const hiddenUsersIds = new Set();
    connections.map((request) =>
      hiddenUsersIds.add(request.touserid.toString()),
    );
    const Allfeed = await User.find({
      $and: [
        { _id: { $ne: req.userid } },
        { _id: { $nin: Array.from(hiddenUsersIds) } },
      ],
    })
      .select("firstName lastName")
      .skip(skip)
      .limit(limit);

    // res.send(connections);
    res.send(Allfeed);
  } catch (err) {
    res.status(400).send("ERROR :" + err);
  }
});

module.exports = getuserRouter;
