export interface ReportTemplate {
  id: string
  name: string
  description: string
  type: "financial" | "progress" | "worker" | "material" | "sales" | "rental"
  icon: string
  lastGenerated?: string
}

export interface ReportData {
  title: string
  type: string
  generatedDate: string
  summary: Record<string, string | number>
}
