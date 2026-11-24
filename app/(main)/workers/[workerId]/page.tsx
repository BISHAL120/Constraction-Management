"use client"

import { useParams } from "next/navigation"
import { WorkerDetail } from "@/features/workers/worker-detail"

export default function WorkerDetailPage() {
  const params = useParams<{ workerId: string }>()
  return <WorkerDetail workerId={params.workerId} />
}
