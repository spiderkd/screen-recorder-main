"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteVideo } from "@/app/actions";

export default function DeleteButton({ assetId }: { assetId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <button
      className="text-red-400 text-sm hover:text-red-300"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          const result = await deleteVideo(assetId);
          if (result.success) {
            router.refresh(); // reload server data
          }
        })
      }
    >
      {isPending ? "Deleting..." : "Delete"}
    </button>
  );
}