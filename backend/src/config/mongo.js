const mongoose = require("mongoose");
const { MONGO_URI } = require("./env");

const connectMongo = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("DB: connected");
  } catch (err) {
    console.error(
      "DB: connection failed — continuing without DB"
    );
    console.error(err.message);
  }
};

module.exports = connectMongo;
