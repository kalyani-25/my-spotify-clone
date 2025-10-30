import mongoose from "mongoose";
export default mongoose.model("Album", new mongoose.Schema({
  title: String,
  cover: String
}));
