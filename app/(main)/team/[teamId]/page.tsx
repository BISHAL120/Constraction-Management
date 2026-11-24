"use client"

import { useParams } from "next/navigation"
import { TeamDetail } from "@/features/team/team-detail"

export default function TeamDetailPage() {
  const params = useParams<{ teamId: string }>()
  return <TeamDetail teamId={params.teamId} />
}
