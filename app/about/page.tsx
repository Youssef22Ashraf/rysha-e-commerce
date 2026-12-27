import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function AboutPage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative h-[50vh] flex items-center">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-black/40 z-10" />
          <Image
            src="/placeholder.svg?height=800&width=1600"
            alt="Rysha Craftsmanship"
            fill
            className="object-cover"
            priority
          />
        </div>
        <div className="container relative z-20 mx-auto px-4">
          <h1 className="font-playfair text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">Our Story</h1>
          <p className="text-lg md:text-xl text-white/90 max-w-2xl">
            Preserving ancient Egyptian and Islamic artistic traditions through generations of family craftsmanship
          </p>
        </div>
      </section>

      {/* About Content */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-playfair text-3xl font-bold mb-6">Family Artisanship Since 1985</h2>
              <p className="text-muted-foreground mb-4">
                Rysha (ريشة), meaning "feather" in Arabic, symbolizes the delicate artistry and precision that goes into
                each piece we create. Our journey began in the heart of Cairo, where our founder Ashraf Youssef learned
                the ancient techniques of papyrus making and traditional Egyptian art from his father.
              </p>
              <p className="text-muted-foreground mb-4">
                For over three decades, we have dedicated ourselves to preserving and celebrating the rich artistic
                heritage of Egypt, from the majestic symbols of the Pharaonic era to the elegant calligraphy of Islamic
                tradition.
              </p>
              <p className="text-muted-foreground mb-6">
                Each piece in our collection is handcrafted using traditional methods passed down through generations,
                ensuring authenticity and cultural significance in every brushstroke.
              </p>
              <Button asChild>
                <Link href="/craftsmanship">Explore Our Craftsmanship</Link>
              </Button>
            </div>
            <div className="relative h-[500px] rounded-lg overflow-hidden">
              <Image
                src="/placeholder.svg?height=1000&width=800"
                alt="Rysha Artisans at Work"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Our Artist & Founder */}
      <section className="py-16 bg-beige-50">
        <div className="container mx-auto px-4">
          <h2 className="font-playfair text-3xl font-bold text-center mb-12">Meet Our Founder & Artist</h2>
          <div className="flex flex-col items-center max-w-2xl mx-auto">
            <div className="relative h-64 w-64 mx-auto rounded-full overflow-hidden mb-6">
              <Image src="/placeholder.svg?height=256&width=256" alt="Ashraf Youssef" fill className="object-cover" />
            </div>
            <h3 className="font-playfair text-xl font-bold mb-2 text-center">Ashraf Youssef</h3>
            <p className="text-muted-foreground mb-4 text-center">Master Papyrus Artist & Founder</p>
            <p className="text-muted-foreground text-center mb-6">
              With over 35 years of experience, Ashraf Youssef has mastered the ancient techniques of papyrus making and
              traditional Egyptian art. His expertise spans both Pharaonic symbols and hieroglyphics as well as Islamic
              calligraphy, creating authentic pieces that honor Egypt's rich artistic heritage.
            </p>
            <p className="text-muted-foreground text-center">
              Ashraf founded Rysha in 1985 with a mission to preserve and celebrate the artistic traditions of Egypt.
              His work has been commissioned by prestigious organizations, educational institutions, and collectors
              worldwide.
            </p>
          </div>
        </div>
      </section>

      {/* Our Workshop */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <h2 className="font-playfair text-3xl font-bold text-center mb-6">Our Workshop in Cairo</h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Visit our studio in Cairo to witness the ancient art of papyrus-making and see our artists at work
          </p>
          <div className="relative h-[400px] rounded-lg overflow-hidden">
            <Image
              src="/placeholder.svg?height=800&width=1600"
              alt="Rysha Workshop in Cairo"
              fill
              className="object-cover"
            />
          </div>
          <div className="mt-8 text-center">
            <Button asChild>
              <Link href="/contact">Plan Your Visit</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
