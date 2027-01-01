import { read } from "@/server/gate"
import { listPeople } from "@/server/people"

export const getPeople = read("people.manage", async (reader) => ({
  ...(await listPeople(reader)),
  me: reader.person.id,
}))

export type PersonRow = Awaited<ReturnType<typeof getPeople>>["people"][number]
