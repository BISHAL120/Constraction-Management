"use client"

import { useState } from "react"
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs"
import { AgentsPanel } from "./agents"
import { LeadBoard } from "./lead-board"
import { SalesOverview } from "./sales-overview"

export function SalesHub() {
  const [tab, setTab] = useState("pipeline")
  return (
    <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
      <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
        <TabList aria-label="Sales views">
          <Tab id="pipeline">Pipeline</Tab>
          <Tab id="overview">Funnel and forecast</Tab>
          <Tab id="agents">Agents and commission</Tab>
        </TabList>
      </div>
      <TabPanel id="pipeline"><LeadBoard /></TabPanel>
      <TabPanel id="overview"><SalesOverview /></TabPanel>
      <TabPanel id="agents"><AgentsPanel /></TabPanel>
    </Tabs>
  )
}
