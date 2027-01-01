import { ShieldAlert, ShieldCheck } from "lucide-react"

import { Panel } from "@/components/charts/chart-panel"
import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { getLocale } from "@/lib/get-locale"

import { PageHead } from "../../components/page-head"
import { roleNames } from "../../text"
import { getMe } from "../queries"
import { accountText } from "../text"

export async function MyAccount() {
  const locale = await getLocale()
  const text = accountText[locale]
  const { name, email, role, hasTwoSteps } = await getMe()
  const Shield = hasTwoSteps ? ShieldCheck : ShieldAlert
  return (
    <>
      <PageHead title={<bdi>{name}</bdi>} text={<bdi>{email}</bdi>} />
      <div className="grid max-w-3xl gap-4">
        <Panel>
          <h2>{text.role}</h2>
          <p className="mt-2 font-medium">{roleNames[locale][role].name}</p>
          <p className="text-muted-foreground">{roleNames[locale][role].rights}</p>
        </Panel>
        <Panel>
          <h2>{text.protection}</h2>
          <p className="mt-2 flex items-start gap-2">
            <Shield aria-hidden="true" className={hasTwoSteps ? "text-good" : "text-alert"} />
            {hasTwoSteps ? text.protectionOn : text.protectionOff}
          </p>
          {!hasTwoSteps && (
            <Button asChild className="mt-4">
              <Link href="/dashboard/two-steps">{text.turnOn}</Link>
            </Button>
          )}
        </Panel>
        <Panel>
          <h2>{text.changePassword}</h2>
          <p className="mt-2 max-w-prose text-muted-foreground">{text.changePasswordText}</p>
        </Panel>
      </div>
    </>
  )
}
