const express = require("express");
const { User } = require("../config/schema");
const bcrypt = require("bcrypt");
const { Error } = require("mongoose");

const { userAuth } = require("../middlewares/auth");
const { getJWT } = require("../config/schema");
const userRouter = express.Router();

userRouter.post("/signup", async (req, res) => {
  try {
    const { firstName, lastName, email, password, age, skills } = req.body;
    const hashPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashPassword,
      age,
      skills,
    });
    const userid = user._id;
    const name = user.firstName;
    const token = await user.getJWT(userid,email, name);
    res.status(201).cookie("token", token);
    res.send("User Created successfully");
  } catch (err) {
    console.log(err.message);
    res.status(400).send(err);
  }
});

userRouter.post("/signin", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    const hashPassword = user.password;
    if (!user) {
      throw new Error("Invalid Credentials");
    }
    const isPassword = await bcrypt.compare(password, hashPassword);
    if (isPassword) {
    const userid = user._id;
    const name = user.firstName;
    const token = await user.getJWT(userid,email, name);
      res.cookie("token", token);
      res.status(201).send(token);
    } else {
      throw new Error("Invalid Credentials");
    }
  } catch (err) {
    console.log(err.message);
    res.status(400).json(err.message);
  }
});

userRouter.get("/users", userAuth, async (req, res) => {
  try {
    const email = req.email;
    const users = await User.findOne({ email: email });
    res.json(users);
  } catch (err) {
    console.log(err.message);
    res.status(400).send(err.message);
  }
});

userRouter.put("/users", async (req, res) => {
  try {
    const email = req.headers.email;
    const updateInfo = req.body;
    // console.log(user,updateInfo);
    if (!email) {
      throw new Error("user not found");
    }
    const updateUser = await User.findOneAndUpdate({ email }, updateInfo, {
      new: true,
    });
    res.status(201).send(updateUser);
  } catch (err) {
    res.status(401).send(err);
  }
});

userRouter.patch("/patchUser", async (req, res) => {
  try {
    const allowed_updates = ["skills", "age", "lastName"];
    const userid = req.headers.userid;
    console.log(userid);
    const updateInfo = req.body;
    const safe_info = {};
    allowed_updates.forEach((field) => {
      if (updateInfo[field] !== undefined) {
        safe_info[field] = updateInfo[field];
      }
    });
    if (Object.keys(safe_info).length === 0) {
      throw new Error("No valid fields to update");
    }

    console.log(safe_info);
    const updatedUser = await User.findByIdAndUpdate(userid, safe_info, {
      returnDocument: "after",
    });

    res.status(201).send(updatedUser);
  } catch (err) {
    res.status(401).send(err);
  }
});

userRouter.delete("/delete", async (req, res) => {
  try {
    const userId = req.headers.userid;
    console.log(userId);
    const user = await User.findByIdAndDelete(userId);
    res.send("user deleted");
  } catch (err) {
    res.send(err.message);
  }
});

userRouter.patch("/forgetPassword", userAuth, async (req, res) => {
  try {
    const { password } = req.body;
    const existingPassword = password;
    const email = req.email;
    const user = await User.findOne({ email: email });
    const hashPassword = user.password;
    const isCorrect = await bcrypt.compare(existingPassword, hashPassword);
    if (!isCorrect) {
      throw new Error("Enter the correct password");
    } else {
      const { newPassword } = req.body;
      const newHashPassword = await bcrypt.hash(newPassword, 10);
      await User.updateOne(
        { email },
        {
          password: newHashPassword,
        },
      );
    }
    res.cookie("token", null, {
      expires: new Date(Date.now()),
    });
    res.status(201).send("password updated successfully");
  } catch (err) {
    res.status(401).send(err.message);
  }
});

userRouter.post("/logout",(req, res) => {
  try {
    res.cookie("token", null, {
      expires: new Date(Date.now()),
    });
    res.send("Logout successfully");
  } catch (err) {
    res.send(err.message);
  }
});

module.exports = userRouter;
