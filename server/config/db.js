import dns from "node:dns";

dns.setServers(["1.1.1.1", "8.8.8.8"]);
import mongoose from "mongoose";

const connectToDb = async () => {
  const url = process.env.MONGO_URI;
  if (!url) {
    throw new Error("MONGO_URI is not define in environment variables");
  }

  try {
    await mongoose.connect(url);
    console.log("Database connected succesfully");
  } catch (error) {
    console.error("Faild to connect to mongodb", error);
    process.exit(1);
  }
};

export default connectToDb;
