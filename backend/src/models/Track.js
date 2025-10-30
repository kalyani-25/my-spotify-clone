import mongoose from "mongoose";
export default mongoose.model("Track", new mongoose.Schema({
  albumId: { type: mongoose.Schema.Types.ObjectId, ref: "Album" },
  title: String,
  artist: String,
  url: String,
  cover: String
}));
