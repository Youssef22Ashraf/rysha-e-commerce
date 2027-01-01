/*
 * A PostgreSQL of its own for this computer: `pnpm db:start` and `pnpm db:stop`. The first start creates it, with random
 * passwords, outside the project. It only answers to this computer, and it never touches another PostgreSQL.
 *
 * `pnpm db:prepare` does the same in an empty PostgreSQL that already runs, such as the one of the checks on GitHub.
 * DATABASE_ADMIN_URL says where it is.
 */
import { spawn, spawnSync } from "node:child_process"
import { randomBytes } from "node:crypto"
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"

import { Client } from "pg"

import { migrateDatabase } from "./migrate"

const PORT = 54317
const isWindows = process.platform === "win32"
const folder =
  process.env.SHOP_DATABASE_FOLDER ??
  join(process.env.LOCALAPPDATA ?? join(homedir(), ".local", "share"), "rysha-database")
const data = join(folder, "data")
const secretsFile = join(folder, "secrets.json")

/** The real shop, a shop with invented orders to look at, and two for the tests. */
const databases = ["shop", "shop_example", "shop_test", "shop_browser"]

function programs(): string {
  const installed = isWindows ? "C:\\Program Files\\PostgreSQL" : "/usr/lib/postgresql"
  const versions = existsSync(installed)
    ? readdirSync(installed)
        .filter((version) => Number(version) >= 17)
        .toSorted((a, b) => Number(b) - Number(a))
        .map((version) => join(installed, version, "bin"))
    : []
  const found = [process.env.PGBIN, ...versions].find(
    (bin) => bin !== undefined && existsSync(join(bin, isWindows ? "initdb.exe" : "initdb")),
  )
  if (!found) throw new Error("Install PostgreSQL 17 or later, or say with PGBIN where its programs are.")
  return found
}

interface Passwords {
  readonly owner: string
  readonly app: string
  readonly signIn: string
}
type Secrets = Passwords & { readonly admin: string }

const newPassword = () => randomBytes(24).toString("hex")
const newPasswords = (): Passwords => ({ owner: newPassword(), app: newPassword(), signIn: newPassword() })

function run(program: string, args: readonly string[]) {
  const { status, stderr } = spawnSync(join(programs(), program), args, {
    encoding: "utf8",
    windowsHide: true,
  })
  return { isFine: status === 0, message: stderr }
}

const isRunning = () => run("pg_isready", ["-h", "127.0.0.1", "-p", String(PORT)]).isFine

function create(): void {
  mkdirSync(folder, { recursive: true })
  const secrets: Secrets = { admin: newPassword(), ...newPasswords() }
  const passwordFile = join(folder, "password.txt")
  writeFileSync(passwordFile, secrets.admin, { mode: 0o600 })
  const settings = {
    listen_addresses: "127.0.0.1",
    port: PORT,
    shared_buffers: "32MB",
    max_connections: 40,
    max_wal_size: "256MB",
    max_parallel_workers_per_gather: 0,
    timezone: "UTC",
  }
  const { isFine, message } = run("initdb", [
    ...["-D", data, "-U", "shop_admin", `--pwfile=${passwordFile}`, "--auth=scram-sha-256"],
    ...["--encoding=UTF8", "--locale=C", "--locale-provider=builtin", "--builtin-locale=C.UTF-8"],
    "--data-checksums",
    ...Object.entries(settings).flatMap(([name, value]) => ["-c", `${name}=${value}`]),
  ])
  rmSync(passwordFile)
  if (!isFine) throw new Error(message)
  writeFileSync(secretsFile, JSON.stringify(secrets), { mode: 0o600 })
}

async function start(): Promise<void> {
  if (!existsSync(secretsFile)) create()
  if (isRunning()) return
  const program = join(programs(), "pg_ctl")
  const args = ["start", "-D", data, "-l", join(folder, "server.log")]
  // Closing this terminal must not stop the database. On Windows, only Start-Process sets a program completely free.
  if (isWindows) {
    const list = args.map((arg) => `'"${arg}"'`).join(",")
    const command = `Start-Process -WindowStyle Hidden -FilePath '${program}.exe' -ArgumentList ${list}`
    spawnSync("powershell", ["-NoProfile", "-Command", command], { windowsHide: true })
  } else {
    spawn(program, args, { detached: true, stdio: "ignore" }).unref()
  }
  for (let tries = 0; !isRunning(); tries++) {
    if (tries === 60) throw new Error(`The database does not start. Look into ${join(folder, "server.log")}`)
    await new Promise((done) => setTimeout(done, 500))
  }
}

/** The address of a database in the same PostgreSQL, for one of its roles. */
function addressFor(admin: string, role: string, password: string, database: string): string {
  const address = new URL(admin)
  address.username = role
  address.password = password
  address.pathname = database
  return address.href
}

/** A second time would give the roles new passwords, and lock out the shop that uses the old ones. */
async function mustBeNew(admin: string): Promise<void> {
  const client = new Client(admin)
  await client.connect()
  try {
    const { rowCount } = await client.query(
      "SELECT FROM pg_roles WHERE rolname IN ('shop_owner', 'shop_app')",
    )
    if (rowCount) throw new Error("This PostgreSQL was prepared before. Its addresses are in .env.local.")
  } finally {
    await client.end()
  }
}

/** Makes the roles, the databases and their tables. What is already there stays. */
async function prepare(admin: string, { owner, app }: Passwords): Promise<void> {
  const client = new Client(admin)
  await client.connect()
  try {
    for (const [role, password] of [
      ["shop_owner", owner],
      ["shop_app", app],
    ]) {
      const { rowCount } = await client.query("SELECT FROM pg_roles WHERE rolname = $1", [role])
      // The names are from this file and the passwords are random letters and digits, so they are safe in SQL.
      await client.query(`${rowCount ? "ALTER" : "CREATE"} ROLE ${role} LOGIN PASSWORD '${password}'`)
    }
    for (const name of databases) {
      const { rowCount } = await client.query("SELECT FROM pg_database WHERE datname = $1", [name])
      if (!rowCount) await client.query(`CREATE DATABASE ${name} OWNER shop_owner`)
    }
  } finally {
    await client.end()
  }
  for (const name of databases) await migrateDatabase(addressFor(admin, "shop_owner", owner, name))
}

/** Adds the settings that .env.local does not have yet. What is already there stays as it is. */
function writeSettings(admin: string, { owner, app, signIn }: Passwords): void {
  const file = ".env.local"
  const text = existsSync(file) ? readFileSync(file, "utf8") : ""
  const missing = Object.entries({
    DATABASE_URL: addressFor(admin, "shop_app", app, "shop"),
    DATABASE_OWNER_URL: addressFor(admin, "shop_owner", owner, "shop"),
    BETTER_AUTH_URL: "http://localhost:3000",
    BETTER_AUTH_SECRET: signIn,
  }).filter(([name]) => !new RegExp(`^${name}=`, "m").test(text))
  if (missing.length === 0) return
  const lines = missing.map(([name, value]) => `${name}=${value}\n`).join("")
  writeFileSync(file, `${text && !text.endsWith("\n") ? `${text}\n` : text}${lines}`, { mode: 0o600 })
}

const [command] = process.argv.slice(2)
if (command === "start") {
  await start()
  const secrets = JSON.parse(readFileSync(secretsFile, "utf8")) as Secrets
  const admin = `postgresql://shop_admin:${secrets.admin}@127.0.0.1:${PORT}/postgres`
  await prepare(admin, secrets)
  writeSettings(admin, secrets)
  console.log(`The database is running on port ${PORT}. Its files are in ${folder}`)
} else if (command === "stop") {
  if (isRunning()) run("pg_ctl", ["stop", "-D", data, "-m", "fast"])
  console.log("The database has stopped.")
} else if (command === "prepare") {
  const admin = process.env.DATABASE_ADMIN_URL
  if (!admin) throw new Error("DATABASE_ADMIN_URL is missing")
  await mustBeNew(admin)
  const passwords = newPasswords()
  await prepare(admin, passwords)
  writeSettings(admin, passwords)
  console.log("The databases are ready.")
} else {
  throw new Error("Use `pnpm db:start` or `pnpm db:stop`.")
}
