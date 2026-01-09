const mongoose = require("mongoose");

const url = 'mongodb://0.0.0.0:27017/market';

const connectDB = async () => {
    await mongoose.connect(url).then(() => {
        console.log("db connected.");
    })
}

module.exports = connectDB;