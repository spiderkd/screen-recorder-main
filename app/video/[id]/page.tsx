import Link from "next/link";
import { getAssetStatus } from "@/app/actions";
import MuxPlayerWrapper from "@/components/MuxPlayerWrapper";
import VideoStatusPoller from "@/components/VideoStatusPoller";
import ShareButton from "@/components/ShareButton";
import VideoSummary from "@/components/VideoSummary";
import {
  ArrowLeft,
  Download,
  Sparkles,
  Video,
  Loader2,
  FileText,
} from "lucide-react";

export default async function VideoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: playbackId } = await params;
  const { status, transcriptStatus, transcript } =
    await getAssetStatus(playbackId);

  const isVideoReady = status === "ready";
  const isTranscriptReady = transcriptStatus === "ready";

  const downloadUrl = `https://stream.mux.com/${playbackId}/high.mp4?download=screen-recording.mp4`;

  return (
    <main className="min-h-screen bg-[#0A0A0A] selection:bg-indigo-500/30 p-6 md:p-12 relative overflow-hidden text-slate-200">
      {/* --- Background Effects --- */}
      <div className="absolute inset-0 w-full h-full bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      <div className="absolute top-1/4 left-0 -z-10 h-[500px] w-[500px] rounded-full bg-indigo-500/20 blur-[120px] -translate-x-1/2"></div>
      <div className="absolute bottom-0 right-0 -z-10 h-[400px] w-[400px] rounded-full bg-purple-500/20 blur-[100px] translate-x-1/3 translate-y-1/3"></div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
        {/* --- Navigation --- */}
        <div className="lg:col-span-3 mb-2">
          <Link
            href="/"
            className="group inline-flex w-fit items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 backdrop-blur-md text-slate-300 rounded-full transition-all duration-300 text-sm font-medium hover:shadow-[0_0_20px_rgba(255,255,255,0.05)]"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Record New Video
          </Link>
        </div>

        {/* --- Left Column: Video Player & Actions --- */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Video Player Container */}
          <div className="bg-[#111111]/80 backdrop-blur-xl rounded-3xl overflow-hidden shadow-2xl border border-white/10 aspect-video relative group">
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none z-10"></div>
            {isVideoReady ? (
              <>
                <MuxPlayerWrapper playbackId={playbackId} />
                {!isTranscriptReady && (
                  <div className="absolute top-4 left-4 z-20">
                    <VideoStatusPoller id={playbackId} isVideoReady={true} />
                  </div>
                )}
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-black/50">
                <VideoStatusPoller id={playbackId} isVideoReady={false} />
              </div>
            )}
          </div>

          {/* Action Buttons Panel */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-[#111111]/80 backdrop-blur-xl p-6 rounded-2xl border border-white/10 shadow-lg gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                <Video className="w-6 h-6 text-indigo-400" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white tracking-wide">
                  Screen Recording
                </h1>
                <p className="text-xs text-slate-400 font-medium mt-0.5">
                  ID: {playbackId.slice(0, 8)}...
                </p>
              </div>
            </div>

            <div className="flex w-full sm:w-auto gap-3">
              <ShareButton />

              {isVideoReady && (
                <a
                  href={downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.5)] hover:-translate-y-0.5"
                >
                  <Download className="w-4 h-4" />
                  <span>Download</span>
                </a>
              )}
            </div>
          </div>

          {/* AI Summary Wrapper */}
          {isVideoReady && isTranscriptReady && (
            <div className="bg-[#111111]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-lg">
              <VideoSummary playbackId={playbackId} />
            </div>
          )}
        </div>

        {/* --- Right Column: Transcript Sidebar --- */}
        <div className="bg-[#111111]/80 backdrop-blur-xl p-6 rounded-3xl border border-white/10 h-[600px] lg:h-auto flex flex-col shadow-2xl relative overflow-hidden">
          {/* Subtle gradient accent */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500 opacity-50"></div>

          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/5">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-white text-lg tracking-wide">
              AI Transcript
            </h3>
          </div>

          {/* Scrollable Transcript Area */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-4 custom-scrollbar [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-white/20">
            {isTranscriptReady ? (
              transcript.length > 0 ? (
                transcript.map((line, i) => (
                  <div
                    key={i}
                    className="group p-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5 transition-all duration-300"
                  >
                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold tracking-wider text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 mb-2 font-mono">
                      {line.time}
                    </span>
                    <p className="text-sm text-slate-300 leading-relaxed group-hover:text-white transition-colors">
                      {line.text}
                    </p>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-3 opacity-70">
                  <FileText className="w-10 h-10 mb-2 opacity-50" />
                  <p className="text-sm italic">
                    No speech detected in this recording.
                  </p>
                </div>
              )
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-indigo-400 gap-4">
                <Loader2 className="w-8 h-8 animate-spin opacity-80" />
                <div className="flex flex-col items-center gap-1">
                  <p className="text-sm font-medium text-slate-300">
                    Generating Transcript
                  </p>
                  <p className="text-xs text-slate-500">
                    This usually takes a few seconds...
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
