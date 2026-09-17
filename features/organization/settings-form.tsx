"use client"

export function SettingsForm() {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border p-4">
        <h3 className="text-sm font-medium">Preferences</h3>
        <p className="mt-1 text-xs text-muted-foreground">Configure your application preferences and notifications.</p>
        <div className="mt-4 space-y-4">
          {[
            { label: "Email Notifications", desc: "Receive email notifications for task assignments and approvals." },
            { label: "SMS Alerts", desc: "Get SMS alerts for urgent items and overdue payments." },
            { label: "Weekly Reports", desc: "Receive weekly summary reports via email every Monday." },
            { label: "Dark Mode Default", desc: "Default to dark mode theme for all users." },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
              <div className="h-5 w-10 rounded-full bg-primary/30" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
