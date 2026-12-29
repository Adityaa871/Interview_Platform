import { StreamVideoClient } from "@stream-io/video-react-sdk";

export function initializeStreamClient(user, token) {
  const apiKey = import.meta.env.VITE_STREAM_API_KEY;
  if (!apiKey) throw new Error("Stream API key is missing.");
  return new StreamVideoClient({ apiKey, user, token });
}

export async function disconnectStreamClient(client) {
  try {
    await client.disconnectUser();
  } catch (error) {
    console.error("Stream disconnect failed", error);
  }
}
