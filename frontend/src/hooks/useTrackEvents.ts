// frontend/src/hooks/useTrackEvents.ts
import { useEffect } from "react";
import { socket } from "../socket.js";  // <— this is the correct path

export function useTrackEvents(onNewTrack: (t: any) => void) {
  useEffect(() => {
    if (!socket) return;
    const handler = (payload: any) => onNewTrack(payload);
    socket.on("track:created", handler);
    return () => socket.off("track:created", handler);
  }, [onNewTrack]);
}
