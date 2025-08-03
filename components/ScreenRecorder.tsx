"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { createUploadUrl, getAssetIdFromUpload } from "@/app/actions";
import {
  Loader2,
  StopCircle,
  Monitor,
  Play,
  UploadCloud,
  CheckCircle2,
} from "lucide-react";

export default function ScreenRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [mediaBlob, setMediaBlob] = useState<Blob | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const liveVideoRef = useRef<HTMLVideoElement>(null);
  const webcamStreamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number | null>(null);

  const router = useRouter();

  const startRecording = async () => {
    try {
      // Step 1: Capture the screen
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });

      // Step 2: Capture the microphone
      const micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        },
        video: false,
      });

      const webcamStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: 320,
          height: 320,
        },
        audio: false,
      });

      // Step 3: Store references for cleanup
      webcamStreamRef.current = webcamStream;
      screenStreamRef.current = screenStream;
      micStreamRef.current = micStream;

      // Step 4: Set up video elements for compositing
      const screenVideo = document.createElement("video");
      screenVideo.srcObject = screenStream;
      screenVideo.play();

      // Set up webcam video for picture-in-picture
      const webcamVideo = document.createElement("video");
      webcamVideo.srcObject = webcamStream;
      webcamVideo.play();

      // Step 5: Create a canvas to composite the streams
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      canvas.width = 1920;
      canvas.height = 1080;
      const draw = () => {
        if (!ctx) return;

        ctx.drawImage(screenVideo, 0, 0, canvas.width, canvas.height);

        const size = 260;
        const x = canvas.width - size - 30;
        const y = canvas.height - size - 30;

        ctx.save();
        ctx.beginPath();
        ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
        ctx.clip();
        // Flip the webcam feed horizontally for a mirror effect
        ctx.translate(x + size / 2, y + size / 2);
        ctx.scale(-1, 1);
        ctx.drawImage(webcamVideo, -size / 2, -size / 2, size, size);
        ctx.restore();

        animationRef.current = requestAnimationFrame(draw);
      };

      draw();

      // Step 6: Capture the composited stream from the canvas
      const canvasStream = canvas.captureStream(30);

      // Step 7: Merge the streams
      const combinedStream = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...micStream.getAudioTracks(),
      ]);

      // Step 8: Show live preview
      if (liveVideoRef.current) {
        liveVideoRef.current.srcObject = combinedStream;
      }

      // Step 9: Set up the recorder
      const mediaRecorder = new MediaRecorder(combinedStream, {
        mimeType: "video/webm; codecs=vp9",
      });

      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      // Step 10: Collect chunks as they're recorded
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      // Step 11: Handle recording completion
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        setMediaBlob(blob);

        if (liveVideoRef.current) {
          liveVideoRef.current.srcObject = null;
        }

        // Critical: Stop all tracks
        webcamStreamRef.current?.getTracks().forEach((t) => t.stop());
        screenStreamRef.current?.getTracks().forEach((t) => t.stop());
        micStreamRef.current?.getTracks().forEach((t) => t.stop());

        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
      };

      // Step 12: Start recording
      mediaRecorder.start();
      setIsRecording(true);

      // Step 13: Handle native "Stop sharing" button
      screenStream.getVideoTracks()[0].onended = stopRecording;
    } catch (err) {
      console.error("Error starting recording:", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleUpload = async () => {
    if (!mediaBlob) return;

    setIsUploading(true);

    try {
      // Step 1: Get a signed upload URL from our server
      const uploadConfig = await createUploadUrl();

      // Step 2: Upload directly to Mux (not through our server!)
      await fetch(uploadConfig.url, {
        method: "PUT",
        body: mediaBlob,
      });

      // Step 3: Poll until processing completes
      while (true) {
        const result = await getAssetIdFromUpload(uploadConfig.id);
        if (result.playbackId) {
          router.push(`/video/${result.playbackId}`);
          break;
        }
        await new Promise((r) => setTimeout(r, 1000));
      }
    } catch (err) {
      console.error("Upload failed", err);
      setIsUploading(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-3xl mx-auto">
      {/* Dynamic Header */}
      <div className="text-center space-y-1">
        <h2 className="text-xl md:text-2xl font-bold text-white tracking-wide">
          {isRecording ? "Recording in progress..." : "Create a new recording"}
        </h2>
        <p className="text-sm text-slate-400 font-medium">
          {isRecording
            ? "Capturing your screen, camera, and microphone."
            : "Ensure your camera and microphone are ready."}
        </p>
      </div>

      {/* Preview Area */}
      <div
        className={`w-full aspect-video rounded-2xl flex items-center justify-center relative overflow-hidden transition-all duration-500 ${
          isRecording
            ? "border-2 border-red-500/50 shadow-[0_0_40px_rgba(239,68,68,0.15)] bg-black"
            : mediaBlob
              ? "border-2 border-emerald-500/30 shadow-[0_0_40px_rgba(16,185,129,0.1)] bg-emerald-950/20"
              : "border-2 border-dashed border-white/10 bg-white/5 hover:bg-white/10"
        }`}
      >
        {/* Live Preview (while recording) */}
        <video
          ref={liveVideoRef}
          autoPlay
          playsInline
          muted
          className={`w-full h-full object-cover transition-opacity duration-300 ${isRecording ? "opacity-100 block" : "opacity-0 hidden"}`}
        />

        {/* Recording Ready State */}
        {!isRecording && mediaBlob && (
          <div className="text-emerald-400 flex flex-col items-center animate-in fade-in zoom-in duration-500">
            <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            </div>
            <span className="font-semibold text-lg">Recording Saved!</span>
            <span className="text-sm text-emerald-500/80 mt-1">
              Ready to be uploaded.
            </span>
          </div>
        )}

        {/* Idle State */}
        {!isRecording && !mediaBlob && (
          <div className="text-slate-500 flex flex-col items-center">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4 ring-1 ring-white/10">
              <Monitor className="w-7 h-7 text-slate-400" />
            </div>
            <span className="font-medium">Preview will appear here</span>
          </div>
        )}

        {/* Live Recording Indicator */}
        {isRecording && (
          <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
            <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
            <span className="text-xs font-bold text-red-500 tracking-widest uppercase">
              Live
            </span>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex w-full gap-4 justify-center sm:w-auto">
        {!isRecording && !mediaBlob && (
          <button
            onClick={startRecording}
            className="group relative w-full sm:w-auto px-8 py-3.5 bg-white text-black hover:bg-slate-200 rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4" fill="currentColor" />
            Start Recording
          </button>
        )}

        {isRecording && (
          <button
            onClick={stopRecording}
            className="group w-full sm:w-auto px-8 py-3.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/50 text-red-500 rounded-xl font-bold transition-all hover:shadow-[0_0_30px_rgba(239,68,68,0.3)] hover:scale-[1.02] active:scale-[0.98] flex justify-center items-center gap-2"
          >
            <StopCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
            Stop Recording
          </button>
        )}

        {mediaBlob && (
          <button
            onClick={handleUpload}
            disabled={isUploading}
            className="group w-full sm:w-auto px-8 py-3.5 bg-linear-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] hover:scale-[1.02] active:scale-[0.98] flex justify-center items-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
          >
            {isUploading ? (
              <>
                <Loader2 className="animate-spin w-5 h-5" />
              </>
            ) : (
              <>
                <UploadCloud className="w-5 h-5 " />
                Upload & Share
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
