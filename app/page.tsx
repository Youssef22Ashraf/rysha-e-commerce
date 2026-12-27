import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import ProductCard from "@/components/product-card"
import { featuredProducts } from "@/lib/products"
import InstagramFeed from "@/components/instagram-feed"

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-black/30 z-10" />
          <Image
            src="/placeholder.svg?height=1080&width=1920"
            alt="Handcrafted Pharaonic Art"
            fill
            className="object-cover"
            priority
          />
        </div>
        <div className="container relative z-20 mx-auto px-4 text-center">
          <h1 className="font-playfair text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
            Handcrafted Pharaonic & Islamic Art
          </h1>
          <p className="text-lg md:text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Authentic Egyptian artistry, preserving centuries of cultural heritage through handmade papyrus and
            calligraphy
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link href="/shop">Explore Collection</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="bg-white/10 backdrop-blur-sm text-white border-white/20 hover:bg-white/20"
              asChild
            >
              <Link href="/about">Our Craftsmanship</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Collections Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <h2 className="font-playfair text-3xl md:text-4xl font-bold text-center mb-12">Explore Our Collections</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="group relative h-[400px] overflow-hidden rounded-lg">
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors z-10" />
              <Image
                src="/placeholder.svg?height=800&width=600"
                alt="Pharaonic Symbols"
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-white p-6">
                <h3 className="font-playfair text-2xl md:text-3xl font-bold mb-4">Pharaonic Symbols</h3>
                <p className="text-white/90 text-center mb-6 max-w-xs">
                  Ancient Egyptian symbols and hieroglyphics on authentic papyrus
                </p>
                <Button
                  variant="outline"
                  className="bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/20"
                  asChild
                >
                  <Link href="/collections/pharaonic">View Collection</Link>
                </Button>
              </div>
            </div>
            <div className="group relative h-[400px] overflow-hidden rounded-lg">
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors z-10" />
              <Image
                src="/placeholder.svg?height=800&width=600"
                alt="Islamic Calligraphy"
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-white p-6">
                <h3 className="font-playfair text-2xl md:text-3xl font-bold mb-4">Islamic Calligraphy</h3>
                <p className="text-white/90 text-center mb-6 max-w-xs">
                  Elegant Quranic verses and Arabic calligraphy in traditional styles
                </p>
                <Button
                  variant="outline"
                  className="bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/20"
                  asChild
                >
                  <Link href="/collections/islamic">View Collection</Link>
                </Button>
              </div>
            </div>
            <div className="group relative h-[400px] overflow-hidden rounded-lg">
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors z-10" />
              <Image
                src="/images/certificate-sample.png"
                alt="Custom Certificates"
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-white p-6">
                <h3 className="font-playfair text-2xl md:text-3xl font-bold mb-4">Custom Certificates</h3>
                <p className="text-white/90 text-center mb-6 max-w-xs">
                  Bespoke certificates and commercial designs for organizations
                </p>
                <Button
                  variant="outline"
                  className="bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/20"
                  asChild
                >
                  <Link href="/custom">Learn More</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-beige-50">
        <div className="container mx-auto px-4">
          <h2 className="font-playfair text-3xl md:text-4xl font-bold text-center mb-4">Featured Artworks</h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Our most popular handcrafted pieces, available in multiple sizes and color variations
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="text-center mt-12">
            <Button size="lg" asChild>
              <Link href="/shop">View All Products</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Customization Banner */}
      <section className="py-16 md:py-24 bg-gradient-to-r from-beige-200 to-beige-100">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center gap-8 md:gap-16">
            <div className="md:w-1/2">
              <h2 className="font-playfair text-3xl md:text-4xl font-bold mb-4">Customize Your Artwork</h2>
              <p className="text-muted-foreground mb-6">
                Choose from various sizes and color options to perfectly match your space and style preferences. Our
                artisans can create custom pieces tailored to your specifications.
              </p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-gold" />
                  <span>Multiple size options from 20×30cm to 100×200cm</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-gold" />
                  <span>Natural or aged papyrus background options</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-gold" />
                  <span>Traditional ink colors: black, gold, and cobalt blue</span>
                </li>
              </ul>
              <Button asChild>
                <Link href="/custom">Create Custom Order</Link>
              </Button>
            </div>
            <div className="md:w-1/2 relative h-[400px] rounded-lg overflow-hidden">
              <Image
                src="/placeholder.svg?height=800&width=600"
                alt="Customizable Artwork"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Instagram Feed */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="font-playfair text-3xl md:text-4xl font-bold text-center mb-4">Follow Our Journey</h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Follow us on Instagram{" "}
            <Link href="https://instagram.com/rysha0824" className="text-primary hover:underline">
              @rysha0824
            </Link>{" "}
            for behind-the-scenes looks at our studio and new designs
          </p>
          <InstagramFeed />
        </div>
      </section>
    </div>
  )
}
