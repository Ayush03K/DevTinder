const express = require("express");
const { connectDB } = require("./config/db");
const cookieParser = require("cookie-parser");

require("dotenv").config();
const app = express();
const userRouter = require("./routes/user");
const connectionrequestRouter = require("./routes/connectionRequest");
const getuserRouter = require("./routes/getusers");

app.use(express.json());
app.use(cookieParser());
app.use("/", userRouter);
app.use("/", connectionrequestRouter);
app.use("/", getuserRouter);
connectDB()
  .then(
    () => console.log("databased Connected successfully"),
    app.listen(3000, () => {
      console.log("server is listening in port 3000");
    }),
  )
  .catch(() => {
    console.error("Error in connecting database");
  });
