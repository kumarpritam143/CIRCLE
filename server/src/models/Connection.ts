import mongoose, { Schema } from "mongoose";

const connectionSchema = new Schema(
  {
    fromUser: { type: Schema.Types.ObjectId, ref: "User", required: true },
    toUser: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["pending", "accepted"],
      default: "pending",
      required: true,
    },
  },
  { timestamps: true }
);

connectionSchema.index({ fromUser: 1, toUser: 1 }, { unique: true });

export default mongoose.model("Connection", connectionSchema);
