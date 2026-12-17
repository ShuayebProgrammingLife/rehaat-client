import { MongoClient } from "mongodb";

const globalForMongo = globalThis as unknown as { _mongoClient?: MongoClient };

export const mongoClient =
  globalForMongo._mongoClient ?? new MongoClient(process.env.MONGODB_URI as string);

if (process.env.NODE_ENV !== "production") {
  globalForMongo._mongoClient = mongoClient;
}

export const db = mongoClient.db(process.env.MONGODB_DB ?? "rehaat");