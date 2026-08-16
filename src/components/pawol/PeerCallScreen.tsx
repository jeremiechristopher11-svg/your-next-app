import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface PeerCallScreenProps {
  myName: string;
  onStatusChange: (status: string) => void;
  onHangUp: () => void;
}

type Signal =
  | { type: "join"; from: string; name: string }
  | { type: "ready"; from: string; name: string }
  | { type: "offer"; from: string; sdp: RTCSessionDescriptionInit }
  | { type: "answer"; from: string; sdp: RTCSessionDescriptionInit }
  | { type: "ice"; from: string; candidate: RTCIceCandidateInit }
  | { type: "bye"; from: string };

const ICE_SERVERS: RTCIceServer[] = [
  { urls: ["stun:stun.l.google.com:19302", "stun:global.stun.twilio.com:3478"] },
];

function cleanCode(v: string) {
  return v.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
}

function randomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 5; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export function PeerCallScreen({ myName, onStatusChange, onHangUp }: PeerCallScreenProps) {
  const [code, setCode] = useState("");
  const [joined, setJoined] = useState(false);
  const [connected, setConnected] = useState(false);
  const [peerName, setPeerName] = useState("");
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("Enter a room code");
  const [seconds, setSeconds] = useState(0);

  const meRef = useRef<string>(Math.random().toString(36).slice(2, 10));
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pendingIceRef = useRef<RTCIceCandidateInit[]>([]);
  const makingOfferRef = useRef(false);

  useEffect(() => {
    onStatusChange(status);
  }, [status, onStatusChange]);

  useEffect(() => {
    if (!connected) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [connected]);

  const send = useCallback((payload: Signal) => {
    void channelRef.current?.send({ type: "broadcast", event: "signal", payload });
  }, []);

  const cleanup = useCallback(() => {
    try {
      send({ type: "bye", from: meRef.current });
    } catch {
      /* ignore */
    }
    pcRef.current?.getSenders().forEach((s) => s.track?.stop());
    pcRef.current?.close();
    pcRef.current = null;
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    if (channelRef.current) void supabase.removeChannel(channelRef.current);
    channelRef.current = null;
  }, [send]);

  useEffect(() => cleanup, [cleanup]);

  const ensurePeer = useCallback(async () => {
    if (pcRef.current) return pcRef.current;
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    pcRef.current = pc;

    const stream =
      localStreamRef.current ??
      (await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      }));
    localStreamRef.current = stream;
    stream.getTracks().forEach((track) => pc.addTrack(track, stream));

    pc.ontrack = (event) => {
      const [remote] = event.streams;
      if (audioRef.current && remote) {
        audioRef.current.srcObject = remote;
        void audioRef.current.play().catch(() => undefined);
      }
    };
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        send({ type: "ice", from: meRef.current, candidate: event.candidate.toJSON() });
      }
    };
    pc.onconnectionstatechange = () => {
      const state = pc.connectionState;
      if (state === "connected") {
        setConnected(true);
        setStatus("Live · you can talk");
      } else if (state === "disconnected" || state === "failed") {
        setConnected(false);
        setStatus("Connection lost");
      }
    };
    return pc;
  }, [send]);

  const makeOffer = useCallback(async () => {
    if (makingOfferRef.current) return;
    makingOfferRef.current = true;
    try {
      const pc = await ensurePeer();
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      send({ type: "offer", from: meRef.current, sdp: offer });
      setStatus("Calling your partner...");
    } catch {
      setError("Microphone access is needed for the call.");
    } finally {
      makingOfferRef.current = false;
    }
  }, [ensurePeer, send]);

  const handleSignal = useCallback(
    async (msg: Signal) => {
      if (msg.from === meRef.current) return;
      try {
        if (msg.type === "join") {
          setPeerName(msg.name);
          send({ type: "ready", from: meRef.current, name: myName });
          return;
        }
        if (msg.type === "ready") {
          // Someone was already in the room: we start the offer.
          setPeerName(msg.name);
          await makeOffer();
          return;
        }
        if (msg.type === "offer") {
          const pc = await ensurePeer();
          await pc.setRemoteDescription(msg.sdp);
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          send({ type: "answer", from: meRef.current, sdp: answer });
          for (const c of pendingIceRef.current) await pc.addIceCandidate(c);
          pendingIceRef.current = [];
          setStatus("Connecting...");
          return;
        }
        if (msg.type === "answer") {
          const pc = pcRef.current;
          if (!pc) return;
          await pc.setRemoteDescription(msg.sdp);
          for (const c of pendingIceRef.current) await pc.addIceCandidate(c);
          pendingIceRef.current = [];
          return;
        }
        if (msg.type === "ice") {
          const pc = pcRef.current;
          if (pc?.remoteDescription) await pc.addIceCandidate(msg.candidate);
          else pendingIceRef.current.push(msg.candidate);
          return;
        }
        if (msg.type === "bye") {
          setConnected(false);
          setStatus("Your partner hung up");
          pcRef.current?.close();
          pcRef.current = null;
        }
      } catch {
        setError("Something went wrong during the call.");
      }
    },
    [ensurePeer, makeOffer, myName, send],
  );

  const join = async () => {
    const room = cleanCode(code);
    if (room.length < 4) {
      setError("Use a room code of at least 4 characters.");
      return;
    }
    setError("");
    setJoined(true);
    setStatus("Waiting for your partner...");
    try {
      localStreamRef.current = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    } catch {
      setError("Allow the microphone to start the call.");
      setJoined(false);
      setStatus("Enter a room code");
      return;
    }

    const channel = supabase.channel(`pawol-call-${room}`, {
      config: { broadcast: { self: false } },
    });
    channelRef.current = channel;
    channel.on("broadcast", { event: "signal" }, ({ payload }) => {
      void handleSignal(payload as Signal);
    });
    channel.subscribe((state) => {
      if (state === "SUBSCRIBED") {
        send({ type: "join", from: meRef.current, name: myName });
      }
    });
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    localStreamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = !next;
    });
  };

  const hangUp = () => {
    cleanup();
    onHangUp();
  };

  const mmss = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-paper">
      <audio ref={audioRef} autoPlay playsInline className="hidden" />

      {!joined ? (
        <div className="scroll-soft flex-1 overflow-y-auto px-5 py-6">
          <h2 className="font-display text-[20px] font-semibold text-ink">Call a partner</h2>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">
            Share the same room code with a friend, then both press Join. You will hear each other
            live, just like a class call.
          </p>

          <label className="mt-6 block text-[12px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Room code
          </label>
          <div className="mt-2 flex gap-2">
            <input
              value={code}
              onChange={(e) => setCode(cleanCode(e.target.value))}
              placeholder="E.G. PAW12"
              inputMode="text"
              autoCapitalize="characters"
              className="min-w-0 w-full rounded-xl border-2 border-line bg-paper-2 px-3.5 py-3 font-display text-[18px] tracking-[0.2em] text-ink outline-none focus:border-teal"
            />
            <button
              type="button"
              onClick={() => setCode(randomCode())}
              className="shrink-0 rounded-xl border-2 border-line bg-paper-2 px-3 text-[12.5px] font-semibold text-ink-2"
            >
              Generate
            </button>
          </div>

          {error && <p className="mt-3 text-[12.5px] text-signal">{error}</p>}

          <button
            type="button"
            onClick={() => void join()}
            className="mt-5 w-full rounded-xl bg-teal px-4 py-3.5 font-display text-[15px] font-semibold text-primary-foreground"
          >
            Join the call
          </button>

          <div className="mt-6 rounded-2xl border-2 border-line bg-paper-2 p-4 text-[12.5px] leading-relaxed text-ink-2">
            <b className="font-semibold text-ink">Tip:</b> use headphones so your partner does not
            hear an echo of their own voice.
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <div className="flex size-24 items-center justify-center rounded-full bg-teal-soft font-display text-[30px] font-semibold text-teal">
            {(peerName || "?").slice(0, 1).toUpperCase()}
          </div>
          <p className="font-display text-[19px] font-semibold text-ink">
            {peerName || "Waiting for your partner"}
          </p>
          <p className="text-[13px] text-ink-2">{status}</p>
          {connected && <p className="font-display text-[15px] text-teal">{mmss}</p>}
          <p className="mt-1 text-[12px] text-muted-foreground">
            Room code · <span className="font-semibold text-ink-2">{cleanCode(code)}</span>
          </p>
          {error && <p className="text-[12.5px] text-signal">{error}</p>}
        </div>
      )}

      <div className="flex items-center justify-center gap-6 border-t border-line bg-paper-2 px-4 py-4">
        <button
          type="button"
          onClick={toggleMute}
          disabled={!joined}
          aria-label={muted ? "Unmute" : "Mute"}
          className={`flex size-12 items-center justify-center rounded-full border-2 transition-colors ${
            muted ? "border-signal bg-signal text-paper-2" : "border-line bg-paper text-ink-2"
          } ${joined ? "" : "opacity-40"}`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
            <path d="M16 9v3a4 4 0 0 1-8 0V5a4 4 0 0 1 8 0" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="23" />
            {muted && <line x1="1" y1="1" x2="23" y2="23" />}
          </svg>
        </button>
        <button
          type="button"
          onClick={hangUp}
          aria-label="End the call"
          className="flex size-12 items-center justify-center rounded-full bg-signal text-paper-2"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5 rotate-[135deg]">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
