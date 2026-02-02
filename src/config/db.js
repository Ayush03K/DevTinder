const mongoose = require("mongoose");

const connectDB = async () => {
    mongoose.connect("mongodb+srv://ayushplay:j0Bfz7rGgXn3jg6c@cluster0.ymmmd.mongodb.net/DevTinder");
}



module.exports = {
    connectDB
}

