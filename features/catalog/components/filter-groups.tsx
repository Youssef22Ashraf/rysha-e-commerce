import type { ProductFilter } from "@/core/product-filter"

import type { FilterGroup } from "../shop-view"

interface FilterGroupsProps {
  groups: readonly FilterGroup[]
  filter: ProductFilter
  onChange: (filter: ProductFilter) => void
}

const toggle = (values: readonly string[], value: string): readonly string[] =>
  values.includes(value) ? values.filter((chosen) => chosen !== value) : [...values, value]

export function FilterGroups({ groups, filter, onChange }: FilterGroupsProps) {
  return (
    <div className="space-y-7">
      {groups.map(({ name, label, options }) => (
        <fieldset key={name}>
          <legend className="mb-1 font-medium">{label}</legend>
          {options.map(({ value, label, count }) => {
            const isChosen = filter[name].includes(value)
            return (
              <label
                key={value}
                className="flex cursor-pointer items-center gap-3 py-2 text-sm has-disabled:cursor-default has-disabled:opacity-50"
              >
                <input
                  type="checkbox"
                  name={name}
                  value={value}
                  checked={isChosen}
                  // An option that shows nothing cannot be chosen, but it can always be switched off.
                  disabled={count === 0 && !isChosen}
                  onChange={() => onChange({ ...filter, [name]: toggle(filter[name], value) })}
                  className="size-5 shrink-0 accent-primary"
                />
                <span className="grow">{label}</span>
                <span aria-hidden="true" className="text-muted-foreground tabular-nums">
                  {count}
                </span>
              </label>
            )
          })}
        </fieldset>
      ))}
    </div>
  )
}
