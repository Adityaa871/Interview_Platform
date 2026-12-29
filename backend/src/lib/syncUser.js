import User from "../models/User.js";
import { upsertStreamUser } from "./stream.js";

export async function syncUser({ clerkId, email, name, profileImage }) {
  if (!email) throw new Error("Clerk user has no email address.");
  const profile = { name: name.trim() || email, email, profileImage: profileImage || "" };
  await upsertStreamUser({ id: clerkId, name: profile.name, image: profile.profileImage });
  return User.findOneAndUpdate({ clerkId }, { $set: profile }, {
    upsert: true, new: true, runValidators: true,
  });
}
