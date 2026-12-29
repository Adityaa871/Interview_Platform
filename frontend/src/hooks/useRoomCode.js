import { useEffect, useRef, useState } from "react";
import * as Y from "yjs";
import api from "../lib/axios";

function encode(bytes) {
  return btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(""));
}
function decode(value) {
  return Uint8Array.from(atob(value), char => char.charCodeAt(0));
}

export function useRoomCode(roomId, language, starter) {
  const active = useRef(null);
  const key = roomId + "/" + language;
  const [view, setView] = useState(null);

  useEffect(() => {
    if (!roomId) return;
    const doc = new Y.Doc();
    const text = doc.getText("code");
    let pending = [];
    let ready = false;
    let closed = false;
    let busy = false;
    let timer;
    const publish = (error = "") => {
      if (!closed) setView({ key, code: text.toString(), ready, error });
    };
    const sync = async () => {
      if (busy) return;
      busy = true;
      let succeeded = false;
      const batch = pending;
      pending = [];
      try {
        const { data } = await api.post(`/sessions/${roomId}/editor`, {
          language, starter: ready ? "" : starter, vector: encode(Y.encodeStateVector(doc)),
          update: batch.length ? encode(Y.mergeUpdates(batch)) : undefined,
        });
        Y.applyUpdate(doc, decode(data.update), "remote");
        succeeded = true;
        ready = true;
        publish();
      } catch (error) {
        pending = [...batch, ...pending];
        publish(error.response?.data?.message || "Reconnecting to the shared editor...");
      } finally {
        busy = false;
        if (!closed) timer = setTimeout(sync, pending.length ? 450 : 900);
        else if (pending.length && succeeded) void sync();
      }
    };
    doc.on("update", (update, origin) => {
      if (origin !== "remote") pending.push(update);
    });
    active.current = { key, text, doc, publish };
    void sync();
    return () => {
      closed = true;
      active.current = null;
      clearTimeout(timer);
      if (pending.length && !busy) void sync();
    };
  }, [key, roomId, language, starter]);

  const changeCode = (value = "") => {
    const current = active.current;
    if (!current || current.key !== key || !view?.ready) return;
    const old = current.text.toString();
    let start = 0;
    let suffix = 0;
    while (start < old.length && start < value.length && old[start] === value[start]) start++;
    while (suffix < old.length - start && suffix < value.length - start &&
      old[old.length - suffix - 1] === value[value.length - suffix - 1]) suffix++;
    current.doc.transact(() => {
      current.text.delete(start, old.length - start - suffix);
      current.text.insert(start, value.slice(start, value.length - suffix));
    });
    current.publish();
  };
  return { code: view?.key === key ? view.code : starter, changeCode,
    ready: view?.key === key && view.ready, error: view?.key === key && view.error };
}
