"use client"

import { useState } from "react"
import { Tab, TabPanel, Tabs } from "@/components/base/tabs/tabs"
import { Page, PageTop, ScrollTabList } from "@/features/core-kit/ui"
import { AllocationBoard } from "./allocation-board"
import { AttendanceBoard } from "./attendance-board"
import { CertificationBoard } from "./certification-board"
import { LeaveBoard } from "./leave-board"
import { PayrollBoard } from "./payroll-board"
import { SkillsMatrix } from "./skills-matrix"
import { WorkerDirectory } from "./worker-directory"

export function WorkersHub() {
  const [tab, setTab] = useState("directory")
  return (
    <Page>
      <PageTop title="Workers" description="Directory, attendance, payroll, leave, certifications and allocation." />
      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
        <ScrollTabList aria-label="Worker sections">
          <Tab id="directory">Directory</Tab>
          <Tab id="attendance">Attendance</Tab>
          <Tab id="payroll">Payroll</Tab>
          <Tab id="leave">Leave</Tab>
          <Tab id="certs">Certifications</Tab>
          <Tab id="allocation">Allocation</Tab>
          <Tab id="skills">Skills</Tab>
        </ScrollTabList>
        <TabPanel id="directory"><WorkerDirectory /></TabPanel>
        <TabPanel id="attendance"><AttendanceBoard /></TabPanel>
        <TabPanel id="payroll"><PayrollBoard /></TabPanel>
        <TabPanel id="leave"><LeaveBoard /></TabPanel>
        <TabPanel id="certs"><CertificationBoard /></TabPanel>
        <TabPanel id="allocation"><AllocationBoard /></TabPanel>
        <TabPanel id="skills"><SkillsMatrix /></TabPanel>
      </Tabs>
    </Page>
  )
}
