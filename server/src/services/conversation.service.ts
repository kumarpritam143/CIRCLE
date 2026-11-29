import Conversation from "../models/Conversation.js";
import type { UserDocument } from "../models/User.js";

export async function getOrCreateConversation(first: UserDocument["_id"], second: UserDocument["_id"]) {
  const ids = [first.toString(), second.toString()].sort();
  return Conversation.findOneAndUpdate(
    { participantKey: ids.join(":") },
    {
      $setOnInsert: {
        participantKey: ids.join(":"),
        participants: ids,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}
