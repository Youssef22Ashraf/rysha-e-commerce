"use client"

import { useState } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

const ProductFilters = () => {
  const [expanded, setExpanded] = useState<string[]>(["category", "size"])

  const categories = [
    { id: "pharaonic", label: "Pharaonic Art" },
    { id: "islamic", label: "Islamic Art" },
  ]

  const symbols = [
    { id: "ankh", label: "Ankh" },
    { id: "horus", label: "Horus" },
    { id: "cartouche", label: "Cartouche" },
    { id: "zodiac", label: "Zodiac" },
    { id: "quran", label: "Quranic Verses" },
    { id: "shahada", label: "Shahada" },
  ]

  const sizes = [
    { id: "20x30", label: "20×30 cm" },
    { id: "30x40", label: "30×40 cm" },
    { id: "40x60", label: "40×60 cm" },
    { id: "70x100", label: "70×100 cm" },
  ]

  const artists = [{ id: "ashraf-youssef", label: "Ashraf Youssef" }]

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-medium mb-4">Filters</h3>
        <Separator className="mb-4" />

        <Accordion type="multiple" value={expanded} onValueChange={setExpanded} className="space-y-2">
          <AccordionItem value="category" className="border-b-0">
            <AccordionTrigger className="py-2 hover:no-underline">
              <span className="text-sm font-medium">Category</span>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2 pt-1">
                {categories.map((category) => (
                  <div key={category.id} className="flex items-center space-x-2">
                    <Checkbox id={`category-${category.id}`} />
                    <Label htmlFor={`category-${category.id}`} className="text-sm font-normal cursor-pointer">
                      {category.label}
                    </Label>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="symbol" className="border-b-0">
            <AccordionTrigger className="py-2 hover:no-underline">
              <span className="text-sm font-medium">Symbol</span>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2 pt-1">
                {symbols.map((symbol) => (
                  <div key={symbol.id} className="flex items-center space-x-2">
                    <Checkbox id={`symbol-${symbol.id}`} />
                    <Label htmlFor={`symbol-${symbol.id}`} className="text-sm font-normal cursor-pointer">
                      {symbol.label}
                    </Label>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="size" className="border-b-0">
            <AccordionTrigger className="py-2 hover:no-underline">
              <span className="text-sm font-medium">Size</span>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2 pt-1">
                {sizes.map((size) => (
                  <div key={size.id} className="flex items-center space-x-2">
                    <Checkbox id={`size-${size.id}`} />
                    <Label htmlFor={`size-${size.id}`} className="text-sm font-normal cursor-pointer">
                      {size.label}
                    </Label>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="artist" className="border-b-0">
            <AccordionTrigger className="py-2 hover:no-underline">
              <span className="text-sm font-medium">Artist</span>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2 pt-1">
                {artists.map((artist) => (
                  <div key={artist.id} className="flex items-center space-x-2">
                    <Checkbox id={`artist-${artist.id}`} />
                    <Label htmlFor={`artist-${artist.id}`} className="text-sm font-normal cursor-pointer">
                      {artist.label}
                    </Label>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  )
}

export default ProductFilters
