import * as Y from "yjs";
import Session from "../models/Session.js";

const languages = new Set(["javascript", "python", "java"]);

export async function syncEditor(req, res, next) {
  const { language, starter = "", update, vector } = req.body ?? {};
  if (!languages.has(language) || typeof starter !== "string" || starter.length > 32768 ||
      typeof vector !== "string" || (update !== undefined && typeof update !== "string")) {
    return res.status(400).json({ message: "Invalid editor request." });
  }
  const path = "editor." + language;
  const room = { _id: req.params.id, status: "active", $or: [{ host: req.user._id }, { participant: req.user._id }] };
  try {
    for (let attempt = 0; attempt < 5; attempt++) {
      const session = await Session.findOne(room).select("+editor");
      if (!session) return res.status(403).json({ message: "An active room membership is required." });
      const snapshot = session.editor?.get(language);
      const doc = new Y.Doc();
      try {
        if (snapshot) Y.applyUpdate(doc, snapshot);
        else doc.getText("code").insert(0, starter);
        let changes;
        try {
          if (update) Y.applyUpdate(doc, Buffer.from(update, "base64"));
          changes = Y.encodeStateAsUpdate(doc, Buffer.from(vector, "base64"));
        } catch {
          return res.status(400).json({ message: "Invalid editor changes." });
        }
        if (update || !snapshot) {
          const nextSnapshot = Buffer.from(Y.encodeStateAsUpdate(doc));
          if (nextSnapshot.length > 1024 * 1024) return res.status(413).json({ message: "Room document is too large." });
          const saved = await Session.updateOne({ ...room, [path]: snapshot || { $exists: false } },
            { $set: { [path]: nextSnapshot } });
          if (!saved.matchedCount) continue;
        }
        return res.json({ update: Buffer.from(changes).toString("base64") });
      } finally {
        doc.destroy();
      }
    }
    return res.status(409).json({ message: "Concurrent edit. Retry synchronization." });
  } catch (error) { next(error); }
}
