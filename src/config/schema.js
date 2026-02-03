const mongoose = require("mongoose");
const { Schema } = require("mongoose");
const { error } = require("pdf-lib");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      require: true,
    },
    lastName: {
      type: String,
    },
    email: {
      type: String,
      require: true,
      trim: true,
      unique: true,
    },
    password: {
      type: String,
      require: true,
      validate(value) {
        if (value.length < 6) {
          throw new error("password should be more than 6 characters");
        }
      },
    },
    age: {
      type: Number,
    },
    skills: [String],
  },
  {
    timestamps: true,
  },
);

const connectionrequestSchema = new mongoose.Schema({
  fromuserid: {
    type: mongoose.Schema.Types.ObjectId,
    ref : 'User',
    require: true,
  },
  touserid: {
    type: mongoose.Schema.Types.ObjectId,
    ref : 'User',
    require: true,
  },
  status: {
    type: String,
    enum: {
      values: ["ignored", "interested", "accepted", "rejected"],
      message: '{VALUE} is not supported',
    },
    require: true,
  },
},{
    timestamps : true,
});

userSchema.methods.getJWT = async function (userid,email, name) {
  const token = await jwt.sign({userid, email, name }, process.env.JWT_SECRET);
  return token;
};

connectionrequestSchema.index({fromuserid : 1 , touserid : 1});

connectionrequestSchema.pre('save', function(){
    const connectionRequest = this;
    if(connectionRequest.touserid.equals(connectionRequest.fromuserid)){
        throw new Error("Cannot Send Request to Yourself!");
    }
})

const User = mongoose.model("User", userSchema);
const ConnectionRequest = mongoose.model(
  "ConnectionRequest",
  connectionrequestSchema
);
module.exports = {
  User,ConnectionRequest
};
