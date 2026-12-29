import { Toaster as Sonner } from "sonner"

/** Short messages at the bottom of the page. `label` is what screen readers call the place where they appear. */
export function Toaster({ label }: { label: string }) {
  return (
    <Sonner
      customAriaLabel={label}
      position="bottom-center"
      toastOptions={{
        classNames: {
          toast: "!border-border !bg-card !font-sans !text-foreground",
          description: "!text-muted-foreground",
          actionButton: "!bg-primary !text-primary-foreground",
        },
      }}
    />
  )
}
