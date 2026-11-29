import mongoose, { Schema } from "mongoose";

const commentSchema = new Schema(
  {
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

const momentSchema = new Schema(
  {
    author: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    text: { type: String, required: true, trim: true, maxlength: 280 },
    imageURL: { type: String, default: "", trim: true },
    likes: { type: [{ type: Schema.Types.ObjectId, ref: "User" }], default: [] },
    comments: { type: [commentSchema], default: [] },
  },
  { timestamps: true }
);

momentSchema.index({ createdAt: -1 });

export default mongoose.model("Moment", momentSchema);
