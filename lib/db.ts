import mongoose from "mongoose";

const globalForMongoose = globalThis as unknown as {
  mongooseConn?: Promise<typeof mongoose>;
};

/** O singură conexiune refolosită între invocările funcțiilor serverless. */
export function connectDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Lipsește MONGODB_URI");
  globalForMongoose.mongooseConn ??= mongoose
    .connect(uri, { dbName: process.env.MONGODB_DB ?? "joyoptic" })
    .catch((e) => {
      // Fără reset, promisiunea respinsă rămânea în cache și fiecare cerere a instanței calde cădea
      // până la repornire, chiar după ce Atlas revenea (proba F-063, 14.12 / 18.12.2026).
      globalForMongoose.mongooseConn = undefined;
      throw e;
    });
  return globalForMongoose.mongooseConn;
}
