import { BrandingPanel } from "@/features/organization/branding-panel"
import { CompanyProfile } from "@/features/organization/company-profile"
import { LegalEntities } from "@/features/organization/legal-entities"

export default function OrganizationPage() {
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <CompanyProfile />
      <LegalEntities />
      <BrandingPanel />
    </div>
  )
}
