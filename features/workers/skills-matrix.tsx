"use client"

import { useMemo } from "react"
import { RiToolsLine } from "@remixicon/react"
import { useWorkers } from "@/lib/store"
import { Empty, SectionCard } from "@/features/core-kit/ui"

/** Workers against the most common skills. */
export function SkillsMatrix() {
  const { items: workers } = useWorkers()
  const skills = useMemo(() => {
    const count = new Map<string, number>()
    workers.forEach((w) => w.skills.forEach((s) => count.set(s, (count.get(s) ?? 0) + 1)))
    return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([s]) => s)
  }, [workers])

  return (
    <SectionCard title="Skills matrix" description="Who can do what. Edit skills on a worker's profile." bodyClassName="p-0 md:p-0">
      {skills.length === 0 ? (
        <div className="p-4"><Empty icon={RiToolsLine} title="No skills recorded" /></div>
      ) : (
        <div className="overflow-x-auto" role="region" aria-label="Skills matrix" tabIndex={0}>
          <table className="border-separate border-spacing-0">
            <thead>
              <tr>
                <th className="sticky start-0 z-10 min-w-36 border-b border-border-button-default bg-background-primary-default px-3 py-2 text-start text-caption-1-medium text-text-secondary">Worker</th>
                {skills.map((s) => (
                  <th key={s} className="min-w-24 border-b border-border-button-default px-2 py-2 text-caption-1-medium text-text-secondary">{s}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {workers.map((w) => (
                <tr key={w.id}>
                  <th scope="row" className="sticky start-0 z-10 border-b border-border-button-default bg-background-primary-default px-3 py-2 text-start text-body-medium text-text-primary">{w.name}</th>
                  {skills.map((s) => (
                    <td key={s} className="border-b border-border-button-default px-2 py-2 text-center">
                      {w.skills.includes(s) ? <span className="inline-block size-3 rounded-full bg-accent-500" role="img" aria-label="Has skill" /> : <span className="text-text-tertiary" aria-hidden>-</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  )
}
