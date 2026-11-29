import mongoose, { Schema } from "mongoose";

const conversationSchema = new Schema(
  {
    participantKey: { type: String, required: true, unique: true },
    participants: {
      type: [{ type: Schema.Types.ObjectId, ref: "User" }],
      required: true,
      validate: {
        validator: (participants: unknown[]) => participants.length === 2,
        message: "A conversation must have exactly two participants",
      },
    },
    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model("Conversation", conversationSchema);
