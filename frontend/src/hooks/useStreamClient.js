import { useEffect, useRef, useState } from "react";
import { StreamChat } from "stream-chat";
import toast from "react-hot-toast";
import { initializeStreamClient, disconnectStreamClient } from "../lib/stream";
import { sessionApi } from "../api/sessions";

function useStreamClient(session, loadingSession, isHost, isParticipant) {
  const callId = session?.status === "active" && (isHost || isParticipant) ? session.callId : null;
  const [connection, setConnection] = useState(null);
  const teardown = useRef(Promise.resolve());

  useEffect(() => {
    if (!callId || loadingSession) return;
    let cancelled = false;
    let call, chatClient, streamClient;
    const previous = teardown.current;
    const join = async () => {
      await previous;
      if (cancelled) return;
      setConnection(null);
      try {
        const { token, userId, userName, userImage } = await sessionApi.getStreamToken();
        if (cancelled) return;
        const user = { id: userId, name: userName, image: userImage };
        streamClient = await initializeStreamClient(user, token);
        call = streamClient.call("default", callId);
        await call.join();
        if (cancelled) return;
        chatClient = new StreamChat(import.meta.env.VITE_STREAM_API_KEY);
        await chatClient.connectUser(user, token);
        const channel = chatClient.channel("messaging", callId);
        await channel.watch();
        if (!cancelled) setConnection({ callId, streamClient, call, chatClient, channel });
      } catch (error) {
        if (!cancelled) {
          console.error("Room connection failed", error);
          toast.error("Could not connect to the interview room");
          setConnection({ callId });
        }
      }
    };
    const joining = join();
    return () => {
      cancelled = true;
      teardown.current = joining.then(async () => {
        await Promise.allSettled([call?.leave(), chatClient?.disconnectUser()]);
        if (streamClient) await disconnectStreamClient(streamClient);
      });
    };
  }, [callId, loadingSession]);

  const current = connection?.callId === callId ? connection : null;
  return { ...current, isInitializingCall: loadingSession || Boolean(callId && !current) };
}

export default useStreamClient;
