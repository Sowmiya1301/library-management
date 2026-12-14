import mongoose from "mongoose";

// Create a GridFS bucket for storing book cover images
export const getBucket = () =>
  new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: "covers",
  });
