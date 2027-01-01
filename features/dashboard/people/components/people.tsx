import { ShieldAlert, ShieldCheck } from "lucide-react"

import { Panel } from "@/components/charts/chart-panel"
import type { Locale } from "@/core/locale"
import { formatMoment } from "@/lib/format"
import { getLocale } from "@/lib/get-locale"
import { cn } from "@/lib/utils"

import { PageHead } from "../../components/page-head"
import { roleNames } from "../../text"
import { getPeople, type PersonRow } from "../queries"
import { peopleText } from "../text"
import { Invite, InviteAgain, PersonActions } from "./people-forms"

/** Who may come in. Everything here needs a sign-in from the last ten minutes. */
export async function People() {
  const locale = await getLocale()
  const text = peopleText[locale]
  const { people, invitations, me } = await getPeople()
  return (
    <>
      <PageHead title={text.title} text={text.text}>
        <Invite />
      </PageHead>
      <ul className="space-y-4">
        {people.map((person) => (
          <li key={person.id}>
            <PersonPanel person={person} isMe={person.id === me} locale={locale} />
          </li>
        ))}
      </ul>
      {invitations.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3">{text.waiting}</h2>
          <ul className="space-y-4">
            {invitations.map(({ id, email, role, expiresAt }) => (
              // A new link is a new invitation, but the same person, so the link stays open until it is copied.
              <li key={email ?? id}>
                <Panel>
                  <p className="font-medium">
                    <bdi>{email}</bdi>
                  </p>
                  <p className="mb-3 text-sm text-muted-foreground">
                    {role && `${roleNames[locale][role].name}. `}
                    {text.until(formatMoment(expiresAt, locale))}
                  </p>
                  {email && role && <InviteAgain email={email} role={role} />}
                </Panel>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

interface PersonPanelProps {
  person: PersonRow
  isMe: boolean
  locale: Locale
}

function PersonPanel({ person, isMe, locale }: PersonPanelProps) {
  const text = peopleText[locale]
  const { name, email, role, active, hasTwoSteps, lastSignIn } = person
  const Shield = hasTwoSteps ? ShieldCheck : ShieldAlert
  return (
    <Panel>
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
        <div className="min-w-0">
          <h2 className="break-words">
            <bdi>{name}</bdi>
          </h2>
          <p className="break-words text-muted-foreground">
            <bdi>{email}</bdi>
          </p>
        </div>
        <p
          className={cn(
            "rounded-full border px-3 py-0.5 font-medium",
            active ? "border-ochre" : "border-alert text-alert",
          )}
        >
          {active ? roleNames[locale][role].name : text.off}
        </p>
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Shield aria-hidden="true" className={cn("size-4", hasTwoSteps ? "text-good" : "text-alert")} />
          {hasTwoSteps ? text.twoSteps : text.noTwoSteps}
        </span>
        <span>{lastSignIn ? text.lastSignIn(formatMoment(lastSignIn, locale)) : text.notSignedIn}</span>
      </p>
      <div className="mt-4">
        {isMe ? (
          <p className="text-sm font-medium">{text.you}</p>
        ) : (
          <PersonActions person={{ id: person.id, name, role, active }} />
        )}
      </div>
    </Panel>
  )
}
