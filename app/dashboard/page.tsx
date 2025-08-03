import Link from "next/link";
import { listVideos } from "@/app/actions";
import { ArrowLeft, Film, Loader2, Calendar, Play, Plus } from "lucide-react";
import VideoThumbnail from "@/components/VideoThumbnail";
import DeleteButton from "@/components/DeleteButton";

export default async function DashboardPage() {
  const videos = await listVideos();

  return (
    <main className="min-h-screen bg-[#0A0A0A] selection:bg-indigo-500/30 p-6 md:p-12 relative overflow-hidden text-slate-200">
      {/* --- Background Effects --- */}
      <div className="absolute inset-0 w-full h-full bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      <div className="absolute top-0 right-0 -z-10 h-[500px] w-[500px] rounded-full bg-purple-500/20 blur-[120px] translate-x-1/3 -translate-y-1/3"></div>
      <div className="absolute bottom-0 left-0 -z-10 h-[500px] w-[500px] rounded-full bg-indigo-500/20 blur-[120px] -translate-x-1/3 translate-y-1/3"></div>

      <div className="max-w-6xl mx-auto relative z-10">
        {/* --- Header --- */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-12">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60 tracking-tight">
              My Recordings
            </h1>
            <p className="text-slate-400 mt-2 text-sm md:text-base font-medium">
              Manage, view, and share your captured videos.
            </p>
          </div>

          <Link
            href="/"
            className="group flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 backdrop-blur-md text-slate-300 rounded-full transition-all duration-300 text-sm font-medium hover:shadow-[0_0_20px_rgba(255,255,255,0.05)]"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Recorder
          </Link>
        </div>

        {/* --- Main Content --- */}
        {videos.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-24 px-4 text-center border-2 border-dashed border-white/10 rounded-3xl bg-white/[0.02] backdrop-blur-sm shadow-2xl">
            <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center mb-6 ring-1 ring-indigo-500/20">
              <Film className="w-10 h-10 text-indigo-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">
              No recordings yet
            </h3>
            <p className="text-slate-400 mb-8 max-w-md">
              Your workspace is empty. Start capturing your screen, camera, and
              microphone to fill it up.
            </p>
            <Link
              href="/"
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.5)] hover:-translate-y-0.5"
            >
              <Plus className="w-5 h-5" />
              Create your first recording
            </Link>
          </div>
        ) : (
          /* Video Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {videos.map((video) => (
              <div
                key={video.id}
                className="group relative bg-[#111111]/80 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden hover:shadow-[0_0_30px_rgba(99,102,241,0.15)] hover:border-indigo-500/30 transition-all duration-500 hover:-translate-y-1 flex flex-col"
              >
                {/* Thumbnail Area */}
                <Link
                  href={`/video/${video.playback_ids?.[0]?.id}`}
                  className="block relative aspect-video bg-black/50 overflow-hidden"
                >
                  {video.status === "ready" && video.playback_ids?.[0] ? (
                    <>
                      <div className="w-full h-full transition-transform duration-700 group-hover:scale-105">
                        <VideoThumbnail playbackId={video.playback_ids[0].id} />
                      </div>

                      {/* Play Button Overlay (Visible on Hover) */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 transition-transform duration-300 delay-75">
                          <Play
                            className="w-5 h-5 text-white ml-1"
                            fill="currentColor"
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/80 backdrop-blur-sm text-indigo-400">
                      <Loader2 className="animate-spin w-8 h-8 mb-3 opacity-80" />
                      <span className="text-xs font-bold uppercase tracking-widest opacity-80">
                        Processing
                      </span>
                    </div>
                  )}
                </Link>

                {/* Card Footer */}
                <div className="p-4 flex justify-between items-center bg-gradient-to-b from-transparent to-white/[0.02] border-t border-white/5">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Calendar className="w-4 h-4 opacity-70" />
                    <p className="text-xs font-medium">
                      {new Date(
                        Number(video.created_at) * 1000,
                      ).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  {/* Assuming DeleteButton component handles its own functionality. 
                      You may want to style the DeleteButton internals later! */}
                  <div className="opacity-70 group-hover:opacity-100 transition-opacity">
                    <DeleteButton assetId={video.id} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
