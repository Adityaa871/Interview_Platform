import { chatClient, streamClient } from "../lib/stream.js";
import Session from "../models/Session.js";

export async function createSession(req, res) {
  try {
    const { problem, difficulty } = req.body ?? {};
    const userId = req.user._id;
    const clerkId = req.user.clerkId;

    if (typeof problem !== "string" || !problem.trim() || !["easy", "medium", "hard"].includes(difficulty)) {
      return res.status(400).json({ message: "A problem and a valid difficulty are required." });
    }

    // generate a unique call id for stream video
    const callId = `session_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    // create session in db
    const session = new Session({ problem, difficulty, host: userId, callId });
    await session.validate();

    // create stream video call
    await streamClient.video.call("default", callId).getOrCreate({
      data: {
        created_by_id: clerkId,
        settings_override: { limits: { max_participants: 2 }, recording: { mode: "available", quality: "720p" } },
        custom: { problem, difficulty, sessionId: session._id.toString() },
      },
    });

    // chat messaging
    const channel = chatClient.channel("messaging", callId, {
      name: `${problem} Session`,
      created_by_id: clerkId,
      members: [clerkId],
    });

    try {
      await channel.create();
      await session.save();
    } catch (error) {
      await Promise.allSettled([channel.delete(), streamClient.video.call("default", callId).delete({ hard: true })]);
      throw error;
    }

    res.status(201).json({ session });
  } catch (error) {
    console.log("Error in createSession controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function getActiveSessions(_, res) {
  try {
    const sessions = await Session.find({ status: "active" })
      .populate("host", "name profileImage email clerkId")
      .populate("participant", "name profileImage email clerkId")
      .sort({ createdAt: -1 })
      .limit(20);

    res.status(200).json({ sessions });
  } catch (error) {
    console.log("Error in getActiveSessions controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function getMyRecentSessions(req, res) {
  try {
    const userId = req.user._id;

    // get sessions where user is either host or participant
    const sessions = await Session.find({
      status: "completed",
      $or: [{ host: userId }, { participant: userId }],
    })
      .sort({ createdAt: -1 })
      .limit(20);

    res.status(200).json({ sessions });
  } catch (error) {
    console.log("Error in getMyRecentSessions controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function getSessionById(req, res) {
  try {
    const { id } = req.params;

    const session = await Session.findById(id)
      .populate("host", "name email profileImage clerkId")
      .populate("participant", "name email profileImage clerkId");

    if (!session) return res.status(404).json({ message: "Session not found" });

    res.status(200).json({ session });
  } catch (error) {
    console.log("Error in getSessionById controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function joinSession(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const clerkId = req.user.clerkId;

    const session = await Session.findById(id);

    if (!session) return res.status(404).json({ message: "Session not found" });

    if (session.status !== "active") {
      return res.status(400).json({ message: "Cannot join a completed session" });
    }

    if (session.host.toString() === userId.toString()) {
      return res.status(400).json({ message: "Host cannot join their own session as participant" });
    }

    const reserved = await Session.findOneAndUpdate(
      { _id: id, status: "active", participant: null },
      { $set: { participant: userId } },
      { new: true }
    );
    if (!reserved) {
      const current = await Session.findById(id);
      if (current?.status === "active" && current.participant?.equals(userId)) {
        return res.json({ session: current });
      }
      return res.status(409).json({ message: "This room is full or has ended." });
    }

    try {
      const channel = chatClient.channel("messaging", reserved.callId);
      await channel.addMembers([clerkId]);
    } catch (error) {
      await Session.updateOne({ _id: id, status: "active", participant: userId }, { $set: { participant: null } });
      throw error;
    }
    res.json({ session: reserved });
  } catch (error) {
    console.log("Error in joinSession controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function ignoreMissing(operation) {
  try {
    await operation();
  } catch (error) {
    if (error.status !== 404 && error.statusCode !== 404 && error.response?.status !== 404) throw error;
  }
}

export async function endSession(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const session = await Session.findById(id);

    if (!session) return res.status(404).json({ message: "Session not found" });

    // check if user is the host
    if (session.host.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Only the host can end the session" });
    }

    // check if session is already completed
    if (session.status === "completed") {
      return res.status(400).json({ message: "Session is already completed" });
    }

    // Keep the ended call so its recordings remain available to both members.
    const call = streamClient.video.call("default", session.callId);
    await ignoreMissing(() => call.end());

    // delete stream chat channel
    const channel = chatClient.channel("messaging", session.callId);
    await ignoreMissing(() => channel.delete());

    session.status = "completed";
    await session.save();

    res.status(200).json({ session, message: "Session ended successfully" });
  } catch (error) {
    console.log("Error in endSession controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function getSessionRecordings(req, res) {
  const userId = req.user._id;
  try {
    const session = await Session.findOne({
      _id: req.params.id, status: "completed",
      $or: [{ host: userId }, { participant: userId }],
    });
    if (!session) return res.status(404).json({ message: "Session not found" });

    let recordings = [];
    await ignoreMissing(async () => {
      ({ recordings } = await streamClient.video.call("default", session.callId).listRecordings());
    });
    return res.json({ recordings });
  } catch (error) {
    console.error("Could not list session recordings:", error.message);
    return res.status(502).json({ message: "Could not load session recordings." });
  }
}
