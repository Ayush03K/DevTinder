const express = require("express");
const { userAuth } = require("../middlewares/auth");
const { ConnectionRequest, User } = require("../config/schema");
const connectionrequestRouter = express.Router();

connectionrequestRouter.post(
  "/request/send/:status/:touserid",
  userAuth,
  async (req, res) => {
    try {
      const fromuserid = req.userid;
      const touserid = req.params.touserid;
      const status = req.params.status;
      const allowedStatus = ["ignored", "interested"];

      const existingRequest = await ConnectionRequest.findOne({
        $or: [
          { touserid, fromuserid },
          { touserid: fromuserid, fromuserid: touserid },
        ],
      });

      const isUserExist = await User.findById(touserid);
      if(!isUserExist){
        throw new Error("User doesnot Exist");
      }

      if(existingRequest){
        throw new Error("Connection Request Already Exist");
      }
      if (allowedStatus.includes(status)) {
        const sendRequestData = await ConnectionRequest.create({
          fromuserid,
          touserid,
          status,
        });
        const toUser = await User.findById(touserid);
        res
          .status(200)
          .send(
            `${status} request send to ${toUser.firstName} from ${req.name}`,
          );
      } else {
        throw new Error("Invalid Status Type");
      }
    } catch (err) {
      res.status(400).send("ERROR:" + err.message);
    }
  },
);

module.exports = connectionrequestRouter;
