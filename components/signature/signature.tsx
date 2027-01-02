import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import { cn } from "@/lib/utils"

import { type SignatureDrawing, WritingSignature } from "./writing-signature"

/*
 * Everybody can read this repository, and a signature is worth protecting. So its drawing is in a folder that Git
 * ignores. Where the file is missing, for example in the checks of GitHub, the pages show no signature.
 */
function readDrawing(): SignatureDrawing | undefined {
  const file = join(/* turbopackIgnore: true */ process.cwd(), "private", "signature.json")
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : undefined
}

/** The signature of the artist on a sheet of papyrus. */
export function Signature({ className }: { className?: string }) {
  const drawing = readDrawing()
  return drawing ? (
    <PapyrusSheet strips={[9, 5]} seed={12} className={cn("px-8 py-7", className)}>
      <WritingSignature drawing={drawing} />
    </PapyrusSheet>
  ) : null
}
