import mongoose from "mongoose";
import Moment from "../models/Moment.js";
import User, { type UserDocument } from "../models/User.js";
import { HttpError } from "../utils/errors.js";
import { createNotification } from "./notification.service.js";

export async function listMoments(currentUser: UserDocument, limit: number) {
  const visibleAuthors = await User.find({
    $or: [{ _id: currentUser._id }, { "privacy.publicProfile": true }],
  }).distinct("_id");
  const moments = await Moment.find({ author: { $in: visibleAuthors } })
    .populate("author", "displayName photoURL city privacy")
    .populate("comments.author", "displayName photoURL")
    .sort({ createdAt: -1 })
    .limit(limit);
  return moments.map((moment) => {
    const author = moment.author as unknown as UserDocument;
    return {
      id: moment._id.toString(),
      text: moment.text,
      imageURL: moment.imageURL,
      createdAt: moment.createdAt,
      likesCount: moment.likes.length,
      likedByMe: moment.likes.some((likedUser) => likedUser.equals(currentUser._id)),
      author: author
        ? {
            id: author._id.toString(),
            displayName: author.displayName,
            photoURL: author.photoURL,
            city: author.privacy.showLocation ? author.city : "",
          }
        : null,
      comments: moment.comments.map((comment) => {
        const commentAuthor = comment.author as unknown as UserDocument;
        return {
          id: comment._id.toString(),
          text: comment.text,
          createdAt: comment.createdAt,
          author: commentAuthor
            ? {
                id: commentAuthor._id.toString(),
                displayName: commentAuthor.displayName,
                photoURL: commentAuthor.photoURL,
              }
            : null,
        };
      }),
    };
  });
}

export async function createMoment(
  author: UserDocument,
  input: { text: string; imageURL?: string | undefined }
) {
  return Moment.create({
    text: input.text,
    imageURL: input.imageURL ?? "",
    author: author._id,
  });
}

export async function updateMoment(
  author: UserDocument,
  momentId: string,
  changes: { text?: string | undefined; imageURL?: string | undefined }
) {
  if (!mongoose.isValidObjectId(momentId)) throw new HttpError(400, "Invalid moment identifier");
  const moment = await Moment.findOneAndUpdate(
    { _id: momentId, author: author._id },
    { $set: changes },
    { new: true, runValidators: true }
  );
  if (!moment) throw new HttpError(404, "Moment not found or you are not the author");
  return moment;
}

export async function deleteMoment(author: UserDocument, momentId: string) {
  if (!mongoose.isValidObjectId(momentId)) throw new HttpError(400, "Invalid moment identifier");
  const result = await Moment.deleteOne({ _id: momentId, author: author._id });
  if (result.deletedCount === 0) throw new HttpError(404, "Moment not found or you are not the author");
}

export async function setMomentLike(user: UserDocument, momentId: string, liked: boolean) {
  if (!mongoose.isValidObjectId(momentId)) throw new HttpError(400, "Invalid moment identifier");
  const result = await Moment.updateOne(
    liked
      ? { _id: momentId, likes: { $ne: user._id } }
      : { _id: momentId },
    liked ? { $addToSet: { likes: user._id } } : { $pull: { likes: user._id } }
  );
  const moment = await Moment.findById(momentId);
  if (!moment) throw new HttpError(404, "Moment not found");
  if (liked && result.modifiedCount > 0) {
    await createNotification({
      recipient: moment.author,
      actor: user._id,
      type: "moment",
      text: "liked your moment",
      resourceId: moment._id,
    });
  }
  return moment;
}

export async function addMomentComment(
  user: UserDocument,
  momentId: string,
  text: string
) {
  if (!mongoose.isValidObjectId(momentId)) throw new HttpError(400, "Invalid moment identifier");
  const moment = await Moment.findByIdAndUpdate(
    momentId,
    { $push: { comments: { author: user._id, text } } },
    { new: true }
  );
  if (!moment) throw new HttpError(404, "Moment not found");
  await createNotification({
    recipient: moment.author,
    actor: user._id,
    type: "comment",
    text: "commented on your moment",
    resourceId: moment._id,
  });
  return moment;
}

export async function deleteMomentComment(
  user: UserDocument,
  momentId: string,
  commentId: string
) {
  if (!mongoose.isValidObjectId(momentId) || !mongoose.isValidObjectId(commentId)) {
    throw new HttpError(400, "Invalid moment or comment identifier");
  }
  const result = await Moment.updateOne(
    { _id: momentId },
    { $pull: { comments: { _id: commentId, author: user._id } } }
  );
  if (result.matchedCount === 0) throw new HttpError(404, "Moment not found");
  if (result.modifiedCount === 0) throw new HttpError(404, "Comment not found or you are not the author");
}
