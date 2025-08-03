import ScreenRecorder from "@/components/ScreenRecorder";
import Link from "next/link";
import {
  LayoutGrid,
  Video,
  Sparkles,
  ArrowRight,
  Layers,
  Zap,
  Code2,
  Server,
} from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0A0A0A] selection:bg-indigo-500/30 flex flex-col items-center justify-start pt-20 pb-24 px-6 relative overflow-hidden">
      {/* --- Background Effects --- */}
      <div className="absolute inset-0 w-full h-full bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      <div className="fixed left-0 right-0 top-0 -z-10 m-auto h-[500px] w-[500px] rounded-full bg-indigo-500 opacity-20 blur-[120px]"></div>

      {/* --- Navigation to Dashboard --- */}
      <div className="absolute top-6 right-6 z-20">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 backdrop-blur-md text-slate-200 rounded-full transition-all duration-300 text-sm font-medium group hover:shadow-[0_0_20px_rgba(99,102,241,0.15)] hover:border-indigo-500/30"
        >
          <LayoutGrid className="w-4 h-4 text-indigo-400 group-hover:text-indigo-300 transition-colors" />
          <span className="hidden sm:inline">My Recordings</span>
          <ArrowRight className="w-4 h-4 opacity-0 -ml-2 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
        </Link>
      </div>

      <div className="z-10 w-full max-w-4xl flex flex-col items-center gap-12">
        {/* --- Hero Section --- */}
        <div className="text-center space-y-6 flex flex-col items-center mt-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold tracking-wide uppercase shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Personal Project • Case Study</span>
          </div>

          <div className="space-y-5">
            <h1 className="text-4xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-white to-white/60 tracking-tight leading-tight">
              Ditch the 5-Min Limit. <br className="hidden sm:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                Record Freely.
              </span>
            </h1>

            <p className="text-slate-400 text-base md:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
              I got tired of Loom cutting off my technical explanations. I built
              this full-stack alternative to handle seamless WebRTC stream
              compositing, direct-to-Mux video encoding, and AI transcripts—all
              without limits.
            </p>
          </div>
        </div>

        {/* --- Screen Recorder Section --- */}
        <div className="w-full relative group max-w-2xl mx-auto">
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
          <div className="relative bg-[#0A0A0A]/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl">
            <ScreenRecorder />
          </div>
        </div>

        {/* --- Technical Documentation Section for Recruiters --- */}
        <div className="w-full mt-16 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
              How It Works Under The Hood
            </h2>
            <p className="text-slate-400 text-sm md:text-base">
              An overview of the architecture and technical decisions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Card 1: WebRTC & Canvas */}
            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 hover:bg-white/[0.05] transition-colors">
              <div className="w-10 h-10 bg-indigo-500/10 rounded-lg flex items-center justify-center mb-4 border border-indigo-500/20">
                <Layers className="w-5 h-5 text-indigo-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                WebRTC & Canvas Compositing
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                Instead of recording separate video files, the app merges the
                user's screen and webcam feeds directly in the browser.
              </p>
              <ul className="text-sm text-slate-400 space-y-2 list-disc list-inside">
                <li>
                  <strong className="text-slate-200">getDisplayMedia</strong>{" "}
                  captures the screen.
                </li>
                <li>
                  <strong className="text-slate-200">getUserMedia</strong>{" "}
                  captures the webcam & mic.
                </li>
                <li>
                  A hidden{" "}
                  <strong className="text-slate-200">HTML5 Canvas</strong> uses{" "}
                  <code className="text-xs bg-black/50 px-1 py-0.5 rounded text-indigo-300">
                    ctx.arc()
                  </code>{" "}
                  to mask the webcam feed into a circle and overlays it onto the
                  screen feed at 30fps.
                </li>
                <li>
                  <strong className="text-slate-200">captureStream()</strong>{" "}
                  extracts the combined feed for the MediaRecorder API.
                </li>
              </ul>
            </div>

            {/* Card 2: Mux Integration */}
            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 hover:bg-white/[0.05] transition-colors">
              <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center mb-4 border border-purple-500/20">
                <Server className="w-5 h-5 text-purple-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                Direct-to-Mux Uploads
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                Routing large video blobs through a Next.js API route risks
                server timeouts and heavy bandwidth costs.
              </p>
              <ul className="text-sm text-slate-400 space-y-2 list-disc list-inside">
                <li>
                  The server generates a secure{" "}
                  <strong className="text-slate-200">signed upload URL</strong>{" "}
                  via the Mux Video API.
                </li>
                <li>
                  The client uses a{" "}
                  <strong className="text-slate-200">PUT request</strong> to
                  send the WebM blob directly to Mux's ingest servers.
                </li>
                <li>
                  This offloads the heavy lifting, ensuring fast uploads and
                  immediate HLS (HTTP Live Streaming) encoding.
                </li>
              </ul>
            </div>

            {/* Card 3: AI Transcripts */}
            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 hover:bg-white/[0.05] transition-colors md:col-span-2 lg:col-span-1">
              <div className="w-10 h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center mb-4 border border-emerald-500/20">
                <Zap className="w-5 h-5 text-emerald-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                AI-Powered Transcripts
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                As soon as the video is processed, the audio track is extracted
                and run through an AI speech-to-text pipeline. This generates a
                precise, timestamped transcript stored alongside the video
                asset, allowing viewers to read along or quickly jump to
                specific sections of the recording.
              </p>
            </div>

            {/* Card 4: Next.js 15 App Router */}
            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 hover:bg-white/[0.05] transition-colors md:col-span-2 lg:col-span-1">
              <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center mb-4 border border-blue-500/20">
                <Code2 className="w-5 h-5 text-blue-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                Next.js 15 Server Actions
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                The entire backend logic is handled using React Server
                Components and Next.js 15 Server Actions. This creates a secure,
                seamless bridge between the frontend player and the Mux/AI
                backend without exposing any API keys to the client or requiring
                a separate Express server.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
