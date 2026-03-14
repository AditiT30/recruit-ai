"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Loader2,
  CheckCircle2,
  User2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type InterviewConfig = {
  role: string;
  company: string;
  agentName: string;
  tone: string;
  topics: string[];
  questionCount: number;
  customPrompt: string;
  interviewType: string;
};

type Phase = "loading" | "ai-speaking" | "listening" | "processing" | "complete";

type Message = {
  id: string;
  role: "ai" | "user";
  text: string;
  ts: number;
};

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function InterviewSessionPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  /* ── Refs ── */
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const hasStartedRef = useRef(false);

  /* ── State ── */
  const [phase, setPhase] = useState<Phase>("loading");
  const [questions, setQuestions] = useState<string[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [interimText, setInterimText] = useState("");
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [candidateName, setCandidateName] = useState("Candidate");
  const [loadingStatus, setLoadingStatus] = useState("Initializing...");
  const [config, setConfig] = useState<InterviewConfig>({
    role: "",
    company: "",
    agentName: "Alex",
    tone: "professional",
    topics: [],
    questionCount: 7,
    customPrompt: "",
    interviewType: "screening",
  });

  /* ── Read candidate name + interview type from URL ── */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const name = params.get("name");
    const type = params.get("type") ?? "screening";
    if (name) setCandidateName(decodeURIComponent(name));
    setConfig((prev) => ({ ...prev, interviewType: type }));
  }, []);

  /* ── Auto-scroll chat ── */
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, interimText]);

  /* ── Init: camera + mic + fetch config + generate questions ── */
  useEffect(() => {
    let mounted = true;

    async function init() {
      setLoadingStatus("Requesting camera and microphone...");
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (!mounted) return;
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch {
        setLoadingStatus("Camera/microphone access denied — please allow access and refresh.");
        return;
      }

      // AudioContext at Murf's 24 kHz sample rate
      audioCtxRef.current = new AudioContext({ sampleRate: 24000 });

      // Fetch interview config (job info + recruiter settings)
      setLoadingStatus("Loading interview configuration...");
      const urlParams = new URLSearchParams(window.location.search);
      const interviewType = urlParams.get("type") ?? "screening";

      let resolvedConfig: InterviewConfig = {
        role: "",
        company: "the company",
        agentName: "Alex",
        tone: "professional",
        topics: ["Problem Solving", "Communication", "Role Fit", "Culture Fit"],
        questionCount: 7,
        customPrompt: "",
        interviewType,
      };

      try {
        const configRes = await fetch(`/api/interview/config?jobId=${id}`);
        if (configRes.ok) {
          const configData = await configRes.json();
          const s = configData.settings;
          const countMap: Record<string, number> = {
            screening: s.screeningQuestionCount,
            tech: s.techQuestionCount,
            hr_final: s.hrQuestionCount,
          };
          const promptMap: Record<string, string> = {
            screening: s.screeningPrompt,
            tech: s.techPrompt,
            hr_final: s.hrPrompt,
          };
          resolvedConfig = {
            role: configData.job.title,
            company: s.companyName || "the company",
            agentName: s.aiAgentName,
            tone: s.aiTone,
            topics: configData.topics,
            questionCount: countMap[interviewType] ?? 7,
            customPrompt: promptMap[interviewType] ?? "",
            interviewType,
          };
          if (mounted) setConfig(resolvedConfig);
        }
      } catch (err) {
        console.warn("Could not fetch interview config, using defaults:", err);
      }

      if (!mounted) return;

      // Generate questions using resolved config
      setLoadingStatus("Preparing your interview questions...");
      try {
        const res = await fetch("/api/interview/questions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            role: resolvedConfig.role || "the role",
            company: resolvedConfig.company,
            topics: resolvedConfig.topics,
            questionCount: resolvedConfig.questionCount,
            customPrompt: resolvedConfig.customPrompt,
            agentName: resolvedConfig.agentName,
            tone: resolvedConfig.tone,
          }),
        });
        if (!mounted) return;
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setQuestions(data.questions);
      } catch (err) {
        console.error(err);
        setLoadingStatus("Failed to load interview questions — please refresh.");
      }
    }

    init();
    return () => {
      mounted = false;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  /* ── Speak via Murf Falcon TTS ── */
  const speakText = useCallback(async (text: string): Promise<void> => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    if (ctx.state === "suspended") await ctx.resume();

    return new Promise(async (resolve) => {
      try {
        const res = await fetch("/api/interview/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        });
        if (!res.ok || !res.body) {
          console.error("TTS fetch failed:", res.status);
          resolve();
          return;
        }

        // Collect all streaming PCM chunks
        const reader = res.body.getReader();
        const chunks: Uint8Array[] = [];
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) chunks.push(value);
        }

        if (chunks.length === 0) { resolve(); return; }

        // Merge chunks → PCM buffer
        const totalLen = chunks.reduce((s, c) => s + c.length, 0);
        const merged = new Uint8Array(totalLen);
        let off = 0;
        for (const c of chunks) { merged.set(c, off); off += c.length; }

        // PCM 16-bit signed LE → Float32
        const int16 = new Int16Array(merged.buffer, merged.byteOffset, Math.floor(merged.byteLength / 2));
        const f32 = new Float32Array(int16.length);
        for (let i = 0; i < int16.length; i++) f32[i] = int16[i] / 32768;

        if (f32.length === 0) { resolve(); return; }

        const audioBuf = ctx.createBuffer(1, f32.length, 24000);
        audioBuf.getChannelData(0).set(f32);

        const src = ctx.createBufferSource();
        src.buffer = audioBuf;
        src.connect(ctx.destination);
        src.onended = () => resolve();
        src.start();
      } catch (err) {
        console.error("TTS playback error:", err);
        resolve();
      }
    });
  }, []);

  /* ── Capture user speech → returns transcript string ── */
  const getUserSpeech = useCallback((): Promise<string> => {
    return new Promise((resolve) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SR) {
        console.warn("SpeechRecognition not supported");
        resolve("");
        return;
      }

      const rec = new SR();
      recognitionRef.current = rec;
      rec.lang = "en-US";
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      let final = "";

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      rec.onresult = (e: any) => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) final += e.results[i][0].transcript + " ";
          else interim += e.results[i][0].transcript;
        }
        setInterimText(interim || final.trim());
      };

      rec.onend = () => {
        setInterimText("");
        resolve(final.trim());
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      rec.onerror = (e: any) => {
        console.error("STT error:", e.error);
        setInterimText("");
        resolve(final.trim());
      };

      rec.start();
    });
  }, []);

  /* ── Main interview loop — runs once questions load ── */
  useEffect(() => {
    if (questions.length === 0 || hasStartedRef.current) return;
    hasStartedRef.current = true;

    async function runInterview() {
      for (let i = 0; i < questions.length; i++) {
        setCurrentQ(i);
        setPhase("ai-speaking");
        setMessages((prev) => [
          ...prev,
          { id: `ai-${i}`, role: "ai", text: questions[i], ts: Date.now() },
        ]);

        await speakText(questions[i]);

        setPhase("listening");
        const answer = await getUserSpeech();

        if (answer) {
          setMessages((prev) => [
            ...prev,
            { id: `user-${i}`, role: "user", text: answer, ts: Date.now() },
          ]);
        }

        setPhase("processing");
        await sleep(900);
      }

      // Closing message using agent name from settings
      setPhase("ai-speaking");
      const closing = `Thank you so much, ${candidateName}. That wraps up the interview. The hiring team at ${config.company} will review your responses and reach out shortly. Have a great day!`;
      setMessages((prev) => [
        ...prev,
        { id: "ai-close", role: "ai", text: closing, ts: Date.now() },
      ]);
      await speakText(closing);

      // Notify recruiter if enabled
      try {
        await fetch("/api/interview/notify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jobId: id,
            candidateName,
            interviewType: config.interviewType,
          }),
        });
      } catch {
        // Non-critical — don't block completion
      }

      setPhase("complete");
    }

    runInterview();
  }, [questions, speakText, getUserSpeech, candidateName]);

  /* ── Controls ── */
  function toggleMute() {
    streamRef.current?.getAudioTracks().forEach((t) => (t.enabled = isMuted));
    setIsMuted((m) => !m);
  }

  function toggleCamera() {
    streamRef.current?.getVideoTracks().forEach((t) => (t.enabled = isCameraOff));
    setIsCameraOff((c) => !c);
  }

  function endCall() {
    recognitionRef.current?.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    audioCtxRef.current?.close();
    router.push(`/interview/${id}`);
  }

  /* ── Cleanup on unmount ── */
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioCtxRef.current?.close();
    };
  }, []);

  const isAISpeaking = phase === "ai-speaking";
  const isListening = phase === "listening";
  const isLoading = phase === "loading";

  return (
    <div className="h-screen bg-[#080910] text-white flex flex-col overflow-hidden">

      {/* ── Top bar ── */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-white/5 bg-[#080910]/90 backdrop-blur-md px-5 z-10">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-cyan-600 shadow shadow-teal-500/30">
            <Mic className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="text-sm font-semibold">RecruitAI</span>
        </Link>

        {/* Question progress dots */}
        <div className="flex items-center gap-3">
          {questions.length > 0 && (
            <div className="flex items-center gap-1.5">
              {questions.map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "rounded-full transition-all duration-300",
                    i < currentQ
                      ? "h-1.5 w-1.5 bg-teal-500"
                      : i === currentQ
                        ? "h-1.5 w-3 bg-teal-400"
                        : "h-1.5 w-1.5 bg-slate-700"
                  )}
                />
              ))}
            </div>
          )}
          <Badge
            variant="outline"
            className={cn(
              "text-[10px] border h-5 px-1.5",
              isAISpeaking
                ? "border-teal-600/40 bg-teal-600/10 text-teal-400"
                : isListening
                  ? "border-cyan-500/40 bg-cyan-500/10 text-cyan-400"
                  : "border-slate-700 text-slate-500"
            )}
          >
            {isLoading
              ? "Preparing…"
              : isAISpeaking
                ? "AI Speaking"
                : isListening
                  ? "Listening…"
                  : phase === "processing"
                    ? "Processing…"
                    : phase === "complete"
                      ? "Complete"
                      : `Q ${currentQ + 1} / ${questions.length}`}
          </Badge>
        </div>

        <Button
          onClick={endCall}
          size="sm"
          variant="outline"
          className="h-8 bg-red-600/10 hover:bg-red-600/20 text-red-400 border-red-600/30 text-xs gap-1.5"
        >
          <PhoneOff className="h-3.5 w-3.5" />
          End Interview
        </Button>
      </header>

      {/* ── Body ── */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── Left: AI avatar + webcam ── */}
        <div className="flex flex-col flex-1 p-4 gap-3 min-w-0">

          {/* Main video area */}
          <div className="relative flex flex-1 items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/40 overflow-hidden">

            {/* Ambient glow when AI is speaking */}
            <div
              className={cn(
                "absolute inset-0 transition-opacity duration-700 rounded-2xl",
                isAISpeaking
                  ? "opacity-100 bg-[radial-gradient(ellipse_at_center,rgba(20,184,166,0.07)_0%,transparent_70%)]"
                  : "opacity-0"
              )}
            />

            {phase !== "complete" ? (
              <div className="flex flex-col items-center gap-6 relative z-10">

                {/* AI avatar */}
                <div className="relative flex items-center justify-center">
                  {/* Ripple rings */}
                  {isAISpeaking && (
                    <>
                      <div
                        className="absolute h-52 w-52 rounded-full border border-teal-500/15 animate-ping"
                        style={{ animationDuration: "2.2s" }}
                      />
                      <div
                        className="absolute h-40 w-40 rounded-full border border-teal-500/25 animate-ping"
                        style={{ animationDuration: "1.5s" }}
                      />
                    </>
                  )}

                  {/* Avatar circle */}
                  <div
                    className={cn(
                      "relative z-10 flex h-28 w-28 items-center justify-center rounded-full border-2 transition-all duration-500",
                      isAISpeaking
                        ? "border-teal-500/70 bg-gradient-to-br from-teal-500/25 to-cyan-600/25 shadow-[0_0_50px_-8px_rgba(20,184,166,0.4)]"
                        : "border-slate-700 bg-slate-800/60"
                    )}
                  >
                    <Mic
                      className={cn(
                        "h-12 w-12 transition-colors duration-300",
                        isAISpeaking ? "text-teal-400" : "text-slate-500"
                      )}
                    />
                  </div>
                </div>

                {/* Name + waveform bars + status */}
                <div className="flex flex-col items-center gap-2.5">
                  <p className="text-sm font-medium text-slate-300">AI Interviewer</p>

                  {/* Animated waveform */}
                  <div className="flex items-end gap-1 h-8">
                    {Array.from({ length: 9 }).map((_, i) => (
                      <div
                        key={i}
                        className={cn(
                          "w-1.5 rounded-full transition-all duration-300",
                          isAISpeaking ? "bg-teal-400" : "bg-slate-700 h-[4px]"
                        )}
                        style={
                          isAISpeaking
                            ? {
                                animation: "wave 0.8s ease-in-out infinite",
                                animationDelay: `${i * 0.09}s`,
                              }
                            : undefined
                        }
                      />
                    ))}
                  </div>

                  <p className="text-xs text-slate-500 min-h-[1rem]">
                    {isLoading
                      ? loadingStatus
                      : isAISpeaking
                        ? "Speaking…"
                        : isListening
                          ? "Listening to you…"
                          : phase === "processing"
                            ? "Preparing next question…"
                            : ""}
                  </p>

                  {isLoading && (
                    <Loader2 className="h-5 w-5 text-teal-500 animate-spin mt-1" />
                  )}
                </div>
              </div>
            ) : (
              /* ── Complete state ── */
              <div className="flex flex-col items-center gap-5 text-center px-8 relative z-10">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-600/15 border border-teal-600/25">
                  <CheckCircle2 className="h-8 w-8 text-teal-400" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-white">Interview Complete!</h2>
                  <p className="mt-2 text-sm text-slate-400 max-w-xs">
                    Great job, {candidateName}. The hiring team will review your responses and be in touch soon.
                  </p>
                </div>
                <Button
                  onClick={() => router.push(`/interview/${id}`)}
                  className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500"
                >
                  Back to Portal
                </Button>
              </div>
            )}

            {/* User webcam — picture-in-picture */}
            <div className="absolute bottom-4 right-4 w-36 h-24 rounded-xl overflow-hidden border-2 border-slate-700 shadow-xl bg-slate-800">
              {isCameraOff ? (
                <div className="w-full h-full flex items-center justify-center">
                  <User2 className="h-6 w-6 text-slate-500" />
                </div>
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              )}
              <div className="absolute bottom-1 left-0 right-0 flex justify-center">
                <span className="text-[10px] text-slate-200 bg-black/60 rounded px-1.5 py-0.5 truncate max-w-[90%]">
                  {candidateName}
                </span>
              </div>
            </div>
          </div>

          {/* Control bar */}
          <div className="flex items-center justify-center gap-3 py-1">
            <Button
              onClick={toggleMute}
              size="icon"
              variant="outline"
              title={isMuted ? "Unmute microphone" : "Mute microphone"}
              className={cn(
                "h-11 w-11 rounded-full",
                isMuted
                  ? "bg-red-600/20 border-red-600/30 text-red-400 hover:bg-red-600/30"
                  : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
              )}
            >
              {isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>

            <Button
              onClick={toggleCamera}
              size="icon"
              variant="outline"
              title={isCameraOff ? "Turn camera on" : "Turn camera off"}
              className={cn(
                "h-11 w-11 rounded-full",
                isCameraOff
                  ? "bg-red-600/20 border-red-600/30 text-red-400 hover:bg-red-600/30"
                  : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
              )}
            >
              {isCameraOff ? <VideoOff className="h-4 w-4" /> : <Video className="h-4 w-4" />}
            </Button>

            <Button
              onClick={endCall}
              size="icon"
              className="h-11 w-11 rounded-full bg-red-600 hover:bg-red-500 text-white border-0"
              title="End interview"
            >
              <PhoneOff className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* ── Right: Live transcript ── */}
        <div className="w-[320px] shrink-0 flex flex-col border-l border-white/5 bg-slate-950/40">

          {/* Chat header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 shrink-0">
            <h2 className="text-sm font-semibold text-white">Live Transcript</h2>
            <Badge
              variant="outline"
              className={cn(
                "text-[10px] border h-5 px-1.5",
                isListening
                  ? "border-teal-600/40 bg-teal-600/10 text-teal-400"
                  : "border-slate-700 text-slate-500"
              )}
            >
              {isListening ? "● Live" : "○ Idle"}
            </Badge>
          </div>

          {/* Messages */}
          <ScrollArea className="flex-1 px-3 py-3">
            <div className="flex flex-col gap-3 pb-2">

              {messages.length === 0 && (
                <div className="py-10 flex flex-col items-center gap-2 text-center">
                  <Loader2 className="h-5 w-5 text-teal-500 animate-spin" />
                  <p className="text-xs text-slate-500">Preparing interview…</p>
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn("flex flex-col gap-1", msg.role === "user" ? "items-end" : "items-start")}
                >
                  <span className="text-[10px] text-slate-600 px-1">
                    {msg.role === "ai" ? "AI Interviewer" : candidateName}
                  </span>
                  <div
                    className={cn(
                      "max-w-[92%] rounded-2xl px-3 py-2 text-xs leading-relaxed",
                      msg.role === "ai"
                        ? "bg-slate-800/80 text-slate-200 rounded-tl-sm"
                        : "bg-teal-600/20 text-teal-100 border border-teal-600/20 rounded-tr-sm"
                    )}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {/* Live interim speech */}
              {interimText && (
                <div className="flex flex-col gap-1 items-end">
                  <span className="text-[10px] text-slate-600 px-1">{candidateName}</span>
                  <div className="max-w-[92%] rounded-2xl rounded-tr-sm px-3 py-2 text-xs leading-relaxed bg-teal-600/10 text-teal-300 border border-dashed border-teal-600/20 italic">
                    {interimText}
                  </div>
                </div>
              )}

              {/* AI thinking dots */}
              {phase === "processing" && (
                <div className="flex items-center gap-1.5 px-2 text-xs text-slate-500">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-1.5 w-1.5 rounded-full bg-slate-600 animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                  <span>Thinking…</span>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>
          </ScrollArea>

          {/* Mic status footer */}
          <div className="px-3 py-3 border-t border-white/5 shrink-0">
            <div
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-xs transition-all duration-300",
                isListening
                  ? "bg-teal-600/10 border border-teal-600/20 text-teal-400"
                  : "bg-slate-900/40 border border-slate-800 text-slate-500"
              )}
            >
              <div
                className={cn(
                  "h-2 w-2 rounded-full shrink-0",
                  isListening ? "bg-teal-400 animate-pulse" : "bg-slate-600"
                )}
              />
              {isListening
                ? "Microphone active — speak now"
                : isAISpeaking
                  ? "AI is speaking…"
                  : phase === "processing"
                    ? "Processing your answer…"
                    : phase === "complete"
                      ? "Interview complete"
                      : "Waiting…"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
