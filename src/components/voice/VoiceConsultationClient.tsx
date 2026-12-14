"use client";

import type Vapi from "@vapi-ai/web";
import {
  AlertTriangleIcon,
  CalendarIcon,
  CheckCircle2Icon,
  MicIcon,
  MicOffIcon,
  PhoneOffIcon,
  ShieldCheckIcon,
  SparklesIcon,
  Volume2Icon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Navbar from "@/components/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { createVapiClient, isVapiConfigured } from "@/lib/vapi";

type CallStatus =
  | "idle"
  | "requesting-mic"
  | "connecting"
  | "active"
  | "ending"
  | "error";

type MicPermissionState =
  | "checking"
  | "unsupported"
  | "prompt"
  | "granted"
  | "denied";

interface TranscriptMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  isFinal: boolean;
}

interface VoiceConsultationClientProps {
  vapiPublicKey: string;
  assistantId: string;
  userFirstName: string;
}

function getReadableAudioError(error: unknown): string {
  if (error instanceof DOMException) {
    if (
      error.name === "NotAllowedError" ||
      error.name === "PermissionDeniedError"
    ) {
      return "Microphone access was denied. Please allow microphone permission in your browser settings and try again.";
    }
    if (
      error.name === "NotFoundError" ||
      error.name === "DevicesNotFoundError"
    ) {
      return "No microphone was detected on this device. Connect a microphone and try again.";
    }
    if (error.name === "NotReadableError") {
      return "Your microphone is currently in use by another application.";
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as { message: unknown }).message === "string"
  ) {
    return (error as { message: string }).message;
  }
  return "Unable to connect to the voice assistant. Please try again.";
}

function VoiceConsultationClient({
  vapiPublicKey,
  assistantId,
  userFirstName,
}: VoiceConsultationClientProps) {
  const isProviderConfigured = isVapiConfigured(vapiPublicKey, assistantId);

  const [micSupportState, setMicSupportState] =
    useState<MicPermissionState>("checking");
  const [hasConsented, setHasConsented] = useState(false);
  const [callStatus, setCallStatus] = useState<CallStatus>("idle");
  const [isMuted, setIsMuted] = useState(false);
  const [isAssistantSpeaking, setIsAssistantSpeaking] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<TranscriptMessage[]>([]);

  const vapiRef = useRef<Vapi | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const hasMediaDevices = Boolean(
      typeof navigator !== "undefined" &&
        navigator.mediaDevices &&
        typeof navigator.mediaDevices.getUserMedia === "function",
    );
    const hasWebRTC = typeof window.RTCPeerConnection !== "undefined";

    if (!hasMediaDevices || !hasWebRTC) {
      setMicSupportState("unsupported");
      return;
    }

    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: "microphone" as PermissionName })
        .then((status) => {
          if (status.state === "granted") setMicSupportState("granted");
          else if (status.state === "denied") setMicSupportState("denied");
          else setMicSupportState("prompt");
        })
        .catch(() => {
          setMicSupportState("prompt");
        });
    } else {
      setMicSupportState("prompt");
    }
  }, []);

  useEffect(() => {
    return () => {
      if (vapiRef.current) {
        vapiRef.current.stop().catch(() => {});
        vapiRef.current = null;
      }
    };
  }, []);

  const attachVapiListeners = (vapi: Vapi) => {
    vapi.on("call-start", () => {
      setCallStatus("active");
      setErrorMessage(null);
      setIsMuted(false);
    });

    vapi.on("call-end", () => {
      setCallStatus("idle");
      setIsAssistantSpeaking(false);
      setVolumeLevel(0);
      setIsMuted(false);
      vapiRef.current = null;
    });

    vapi.on("speech-start", () => {
      setIsAssistantSpeaking(true);
    });

    vapi.on("speech-end", () => {
      setIsAssistantSpeaking(false);
    });

    vapi.on("volume-level", (level) => {
      setVolumeLevel(level);
    });

    vapi.on("message", (msg: unknown) => {
      if (typeof msg !== "object" || msg === null) return;
      const payload = msg as {
        type?: string;
        transcriptType?: string;
        role?: string;
        transcript?: string;
      };

      if (
        payload.type === "transcript" &&
        typeof payload.transcript === "string" &&
        payload.transcript.trim() &&
        (payload.role === "user" || payload.role === "assistant")
      ) {
        const role = payload.role;
        const text = payload.transcript.trim();
        const isFinal = payload.transcriptType === "final";

        setTranscript((prev) => {
          const last = prev[prev.length - 1];
          if (last && last.role === role && !last.isFinal) {
            const updated = [...prev];
            updated[updated.length - 1] = {
              ...last,
              text,
              isFinal,
            };
            return updated;
          }
          return [
            ...prev,
            {
              id: `${Date.now()}-${prev.length}`,
              role,
              text,
              isFinal,
            },
          ];
        });
      }
    });

    vapi.on("error", (err: unknown) => {
      setErrorMessage(getReadableAudioError(err));
      setCallStatus("error");
      setIsAssistantSpeaking(false);
      setVolumeLevel(0);
    });
  };

  const handleStartConsultation = async () => {
    setErrorMessage(null);

    if (!isProviderConfigured) {
      setErrorMessage(
        "Voice provider is not fully configured. Please set NEXT_PUBLIC_VAPI_API_KEY and NEXT_PUBLIC_VAPI_ASSISTANT_ID.",
      );
      return;
    }

    if (micSupportState === "unsupported") {
      setErrorMessage(
        "Your browser does not support WebRTC microphone audio. Please use a modern browser such as Chrome, Edge, or Safari.",
      );
      return;
    }

    if (!hasConsented) {
      setErrorMessage(
        "Please review and accept the patient consultation consent before starting.",
      );
      return;
    }

    try {
      setCallStatus("requesting-mic");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      for (const track of stream.getTracks()) {
        track.stop();
      }
      setMicSupportState("granted");

      setCallStatus("connecting");
      const vapi = createVapiClient(vapiPublicKey);
      vapiRef.current = vapi;
      attachVapiListeners(vapi);

      await vapi.start(assistantId);
    } catch (error) {
      const readable = getReadableAudioError(error);
      if (
        error instanceof DOMException &&
        (error.name === "NotAllowedError" ||
          error.name === "PermissionDeniedError")
      ) {
        setMicSupportState("denied");
      }
      setErrorMessage(readable);
      setCallStatus("error");
      if (vapiRef.current) {
        await vapiRef.current.stop().catch(() => {});
        vapiRef.current = null;
      }
    }
  };

  const handleStopConsultation = async () => {
    setCallStatus("ending");
    try {
      if (vapiRef.current) {
        await vapiRef.current.stop();
        vapiRef.current = null;
      }
    } catch (error) {
      setErrorMessage(getReadableAudioError(error));
    } finally {
      setCallStatus("idle");
      setIsAssistantSpeaking(false);
      setVolumeLevel(0);
      setIsMuted(false);
    }
  };

  const handleToggleMute = () => {
    if (!vapiRef.current || callStatus !== "active") return;
    const nextMuted = !isMuted;
    vapiRef.current.setMuted(nextMuted);
    setIsMuted(nextMuted);
  };

  const isBusy =
    callStatus === "requesting-mic" ||
    callStatus === "connecting" ||
    callStatus === "ending";

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-6xl mx-auto px-6 py-8 pt-24 space-y-8">
        {/* HEADER */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-gradient-to-br from-primary/10 via-primary/5 to-background rounded-3xl p-8 border border-primary/20">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full border border-primary/20">
              <SparklesIcon className="w-3.5 h-3.5 text-primary" />
              <span className="text-sm font-medium text-primary">
                AI Voice Dental Consultation
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold">
              Speak with DentWise AI, {userFirstName || "Patient"}
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Ask dental questions using your microphone and receive real-time
              spoken guidance before booking a clinical visit.
            </p>
          </div>

          <Link href="/appointments">
            <Button size="lg" variant="outline" className="gap-2 shrink-0">
              <CalendarIcon className="w-4 h-4 text-primary" />
              Book a Dentist
            </Button>
          </Link>
        </div>

        {/* BROWSER OR PROVIDER WARNINGS */}
        {micSupportState === "unsupported" && (
          <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-5 flex items-start gap-3">
            <AlertTriangleIcon className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
            <div className="space-y-1 text-sm">
              <p className="font-semibold text-destructive">
                Browser audio not supported
              </p>
              <p className="text-muted-foreground">
                Your current browser does not expose WebRTC or microphone
                capture. Please switch to a supported desktop or mobile browser,
                or schedule an in-person appointment directly.
              </p>
            </div>
          </div>
        )}

        {!isProviderConfigured && (
          <div className="rounded-2xl border border-primary/30 bg-primary/10 p-5 flex items-start gap-3">
            <AlertTriangleIcon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div className="space-y-1 text-sm">
              <p className="font-semibold">
                Voice provider credentials incomplete
              </p>
              <p className="text-muted-foreground">
                Live voice consultation uses Vapi WebRTC and requires{" "}
                <code className="text-foreground">
                  NEXT_PUBLIC_VAPI_API_KEY
                </code>{" "}
                and{" "}
                <code className="text-foreground">
                  NEXT_PUBLIC_VAPI_ASSISTANT_ID
                </code>{" "}
                to be configured in the environment.
              </p>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-5 gap-8">
          {/* LEFT: VOICE CONTROL & CONSENT */}
          <Card className="lg:col-span-2 border-border/50 bg-card/80">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Consultation Session</span>
                <Badge
                  variant={callStatus === "active" ? "default" : "secondary"}
                >
                  {callStatus === "active"
                    ? isAssistantSpeaking
                      ? "AI Speaking"
                      : "Listening"
                    : callStatus === "connecting"
                      ? "Connecting"
                      : callStatus === "requesting-mic"
                        ? "Checking Mic"
                        : "Ready"}
                </Badge>
              </CardTitle>
              <CardDescription>
                Microphone access is requested explicitly when you start.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* VISUALIZER */}
              <div className="rounded-2xl border border-border/60 bg-background/60 p-6 flex flex-col items-center justify-center text-center gap-4 min-h-48">
                <div
                  className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-200 ${
                    callStatus === "active"
                      ? "bg-primary/20 ring-4 ring-primary/30"
                      : "bg-muted"
                  }`}
                  style={
                    callStatus === "active"
                      ? {
                          transform: `scale(${1 + Math.min(volumeLevel, 1) * 0.2})`,
                        }
                      : undefined
                  }
                >
                  {callStatus === "active" && isMuted ? (
                    <MicOffIcon className="w-8 h-8 text-destructive" />
                  ) : (
                    <MicIcon
                      className={`w-8 h-8 ${
                        callStatus === "active"
                          ? "text-primary"
                          : "text-muted-foreground"
                      }`}
                    />
                  )}
                </div>

                <div className="space-y-1">
                  <p className="font-medium text-sm">
                    {callStatus === "active"
                      ? isAssistantSpeaking
                        ? "Assistant is responding..."
                        : isMuted
                          ? "Microphone muted"
                          : "Listening to you..."
                      : callStatus === "connecting"
                        ? "Connecting to Vapi voice assistant..."
                        : callStatus === "requesting-mic"
                          ? "Waiting for microphone permission..."
                          : "Press Start Consultation to begin"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Mic status: {micSupportState}
                  </p>
                </div>

                {callStatus === "active" && (
                  <div className="w-full max-w-48 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-100"
                      style={{
                        width: `${Math.round(Math.min(volumeLevel, 1) * 100)}%`,
                      }}
                    />
                  </div>
                )}
              </div>

              {/* CONSENT */}
              <div className="rounded-xl border border-border/60 bg-background/50 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-primary">
                  <ShieldCheckIcon className="w-4 h-4" />
                  <span>Patient Consent &amp; Ephemeral Privacy</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  DentWise AI provides educational dental guidance and is not a
                  medical diagnosis or emergency service. Transcripts remain
                  ephemeral in your browser session and are not saved to our
                  database or logged by default.
                </p>
                <div className="flex items-start gap-2.5 pt-1">
                  <Checkbox
                    id="voice-consent"
                    checked={hasConsented}
                    disabled={callStatus === "active" || isBusy}
                    onCheckedChange={(checked) =>
                      setHasConsented(checked === true)
                    }
                  />
                  <Label
                    htmlFor="voice-consent"
                    className="text-xs leading-snug cursor-pointer"
                  >
                    I understand and consent to microphone audio processing for
                    this live AI consultation.
                  </Label>
                </div>
              </div>

              {errorMessage && (
                <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {errorMessage}
                </div>
              )}

              {/* CONTROLS */}
              <div className="flex flex-col sm:flex-row gap-3">
                {callStatus === "active" ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1 gap-2"
                      onClick={handleToggleMute}
                    >
                      {isMuted ? (
                        <>
                          <MicIcon className="w-4 h-4" />
                          Unmute
                        </>
                      ) : (
                        <>
                          <MicOffIcon className="w-4 h-4" />
                          Mute
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      className="flex-1 gap-2"
                      onClick={handleStopConsultation}
                    >
                      <PhoneOffIcon className="w-4 h-4" />
                      Stop Session
                    </Button>
                  </>
                ) : (
                  <Button
                    type="button"
                    size="lg"
                    className="w-full gap-2"
                    disabled={
                      isBusy ||
                      !isProviderConfigured ||
                      micSupportState === "unsupported" ||
                      !hasConsented
                    }
                    onClick={handleStartConsultation}
                  >
                    <MicIcon className="w-4 h-4" />
                    {callStatus === "requesting-mic"
                      ? "Checking Microphone..."
                      : callStatus === "connecting"
                        ? "Connecting..."
                        : "Start Consultation"}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* RIGHT: TRANSCRIPT & NEXT STEPS */}
          <Card className="lg:col-span-3 border-border/50 bg-card/80 flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Volume2Icon className="w-5 h-5 text-primary" />
                  Live Conversation Transcript
                </CardTitle>
                <CardDescription>
                  Ephemeral session transcript — cleared automatically when you
                  leave this page.
                </CardDescription>
              </div>
              {transcript.length > 0 && callStatus !== "active" && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setTranscript([])}
                >
                  Clear
                </Button>
              )}
            </CardHeader>

            <CardContent className="flex-1 flex flex-col justify-between gap-6">
              <div className="min-h-72 max-h-[420px] overflow-y-auto space-y-3 rounded-xl border border-border/60 bg-background/50 p-4">
                {transcript.length === 0 ? (
                  <div className="h-60 flex flex-col items-center justify-center text-center text-sm text-muted-foreground">
                    <MicIcon className="w-8 h-8 mb-2 opacity-50" />
                    <p>Your live consultation transcript will appear here.</p>
                    <p className="text-xs mt-1">
                      Try asking about tooth sensitivity, cleaning prep, or
                      treatment options.
                    </p>
                  </div>
                ) : (
                  transcript.map((item) => (
                    <div
                      key={item.id}
                      className={`flex ${
                        item.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                          item.role === "user"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-foreground"
                        }`}
                      >
                        <div className="text-[11px] opacity-75 mb-0.5 font-medium">
                          {item.role === "user" ? "You" : "DentWise AI"}
                        </div>
                        <p className={!item.isFinal ? "opacity-80 italic" : ""}>
                          {item.text}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-2.5 text-sm">
                  <CheckCircle2Icon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">Ready for an in-person exam?</p>
                    <p className="text-xs text-muted-foreground">
                      Book directly with an active DentWise dentist after your
                      voice consultation.
                    </p>
                  </div>
                </div>
                <Link
                  href="/appointments?reason=Follow-up%20after%20AI%20voice%20consultation"
                  className="shrink-0"
                >
                  <Button size="sm" className="gap-1.5">
                    <CalendarIcon className="w-3.5 h-3.5" />
                    Book Appointment
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

export default VoiceConsultationClient;
