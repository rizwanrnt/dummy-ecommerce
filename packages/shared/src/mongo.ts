import mongoose from "mongoose";

let connected = false;

export async function connectMongo(uri: string): Promise<typeof mongoose> {
  if (connected && mongoose.connection.readyState === 1) {
    return mongoose;
  }
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  connected = true;
  return mongoose;
}

export { mongoose };
