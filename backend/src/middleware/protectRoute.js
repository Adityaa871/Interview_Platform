import { clerkClient } from "@clerk/express";
import User from "../models/User.js";

import { syncUser } from "../lib/syncUser.js";

export const protectRoute = [
  async (req, res, next) => {
    try {
      const clerkId = req.auth().userId;

      if (!clerkId) return res.status(401).json({ message: "Unauthorized - invalid token" });

      // find user in db by clerk ID
      let user = await User.findOne({ clerkId });

      if (!user) {
        const profile = await clerkClient.users.getUser(clerkId);
        user = await syncUser({
          clerkId, email: profile.primaryEmailAddress?.emailAddress || profile.emailAddresses[0]?.emailAddress,
          name: [profile.firstName, profile.lastName].filter(Boolean).join(" "),
          profileImage: profile.imageUrl,
        });
      }

      // attach user to req
      req.user = user;

      next();
    } catch (error) {
      console.error("Error in protectRoute middleware", error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
];
