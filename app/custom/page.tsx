import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle } from "lucide-react"

export default function CustomPage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative h-[50vh] flex items-center">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-black/40 z-10" />
          <Image
            src="/placeholder.svg?height=800&width=1600"
            alt="Custom Papyrus Art"
            fill
            className="object-cover"
            priority
          />
        </div>
        <div className="container relative z-20 mx-auto px-4">
          <h1 className="font-playfair text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
            Custom Papyrus Creations
          </h1>
          <p className="text-lg md:text-xl text-white/90 max-w-2xl">
            From prestigious certificates to commercial designs, our artisans create bespoke papyrus art for any
            occasion
          </p>
        </div>
      </section>

      {/* Custom Services Tabs */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <h2 className="font-playfair text-3xl font-bold text-center mb-12">Our Custom Services</h2>

          <Tabs defaultValue="certificates" className="w-full">
            <TabsList className="grid w-full grid-cols-1 md:grid-cols-4 mb-8">
              <TabsTrigger value="certificates">Certificates & Awards</TabsTrigger>
              <TabsTrigger value="commercial">Commercial Designs</TabsTrigger>
              <TabsTrigger value="educational">Educational Materials</TabsTrigger>
              <TabsTrigger value="personal">Personal Commissions</TabsTrigger>
            </TabsList>

            <TabsContent value="certificates" className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <div>
                  <h3 className="text-2xl font-playfair font-bold mb-4">Prestigious Certificates & Awards</h3>
                  <p className="text-muted-foreground mb-6">
                    We collaborate with sports federations, educational institutions, and organizations to create
                    authentic papyrus certificates that honor achievements with Egyptian artistic heritage.
                  </p>
                  <div className="space-y-3 mb-8">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                      <p>Sports achievement certificates for federations and tournaments</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                      <p>Academic and educational certificates for schools and universities</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                      <p>Corporate recognition awards with custom designs and logos</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                      <p>Event participation certificates with authentic Egyptian motifs</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-6">
                    Our certificates feature authentic papyrus material, hand-painted designs, and can include your
                    organization's logo, signatures, and custom text in Arabic, English, or other languages.
                  </p>
                  <Button asChild>
                    <Link href="/contact">Request Custom Certificate</Link>
                  </Button>
                </div>
                <div className="relative rounded-lg overflow-hidden border">
                  <Image
                    src="/images/certificate-sample.png"
                    alt="Sports Achievement Certificate"
                    width={800}
                    height={600}
                    className="w-full h-auto"
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white p-4 text-sm">
                    Certificate for the Egyptian Karate Federation
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="commercial" className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <div>
                  <h3 className="text-2xl font-playfair font-bold mb-4">Commercial & Hospitality Designs</h3>
                  <p className="text-muted-foreground mb-6">
                    Ashraf Youssef creates distinctive papyrus designs for businesses looking to incorporate Egyptian
                    heritage into their brand experience.
                  </p>
                  <div className="space-y-3 mb-8">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                      <p>Restaurant menus with authentic Egyptian aesthetics</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                      <p>Hotel and tourism promotional materials</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                      <p>Corporate gifts and promotional items</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                      <p>Event invitations and special occasion announcements</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-6">
                    We've created custom menus for restaurants including McDonald's in Egypt, promotional materials for
                    tourism companies, and special event invitations for corporate clients.
                  </p>
                  <Button asChild>
                    <Link href="/contact">Discuss Commercial Project</Link>
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative rounded-lg overflow-hidden border">
                    <Image
                      src="/placeholder.svg?height=400&width=300"
                      alt="Restaurant Menu Design"
                      width={300}
                      height={400}
                      className="w-full h-auto"
                    />
                  </div>
                  <div className="relative rounded-lg overflow-hidden border">
                    <Image
                      src="/placeholder.svg?height=400&width=300"
                      alt="Hotel Welcome Card"
                      width={300}
                      height={400}
                      className="w-full h-auto"
                    />
                  </div>
                  <div className="relative rounded-lg overflow-hidden border">
                    <Image
                      src="/placeholder.svg?height=400&width=300"
                      alt="Corporate Gift"
                      width={300}
                      height={400}
                      className="w-full h-auto"
                    />
                  </div>
                  <div className="relative rounded-lg overflow-hidden border">
                    <Image
                      src="/placeholder.svg?height=400&width=300"
                      alt="Event Invitation"
                      width={300}
                      height={400}
                      className="w-full h-auto"
                    />
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="educational" className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <div>
                  <h3 className="text-2xl font-playfair font-bold mb-4">Educational Materials</h3>
                  <p className="text-muted-foreground mb-6">
                    We create educational papyrus materials that bring history and culture to life for students and
                    institutions.
                  </p>
                  <div className="space-y-3 mb-8">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                      <p>School certificates for Japanese schools in Egypt</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                      <p>Historical timelines and educational charts</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                      <p>Language learning materials with hieroglyphics and Arabic script</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                      <p>Cultural exchange program materials</p>
                    </div>
                  </div>
                  <Button asChild>
                    <Link href="/contact">Inquire About Educational Materials</Link>
                  </Button>
                </div>
                <div className="relative rounded-lg overflow-hidden border">
                  <Image
                    src="/placeholder.svg?height=600&width=800"
                    alt="Educational Papyrus Materials"
                    width={800}
                    height={600}
                    className="w-full h-auto"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="personal" className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <div>
                  <h3 className="text-2xl font-playfair font-bold mb-4">Personal Commissions</h3>
                  <p className="text-muted-foreground mb-6">
                    Commission a unique piece of papyrus art for yourself or as a meaningful gift.
                  </p>
                  <div className="space-y-3 mb-8">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                      <p>Names written in hieroglyphics or Arabic calligraphy</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                      <p>Wedding and anniversary commemorations</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                      <p>Family trees with Egyptian or Islamic artistic elements</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                      <p>Custom zodiac and birth charts in Egyptian style</p>
                    </div>
                  </div>
                  <Button asChild>
                    <Link href="/contact">Commission Custom Artwork</Link>
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative rounded-lg overflow-hidden border">
                    <Image
                      src="/placeholder.svg?height=400&width=300"
                      alt="Name in Hieroglyphics"
                      width={300}
                      height={400}
                      className="w-full h-auto"
                    />
                  </div>
                  <div className="relative rounded-lg overflow-hidden border">
                    <Image
                      src="/placeholder.svg?height=400&width=300"
                      alt="Wedding Commemoration"
                      width={300}
                      height={400}
                      className="w-full h-auto"
                    />
                  </div>
                  <div className="relative rounded-lg overflow-hidden border">
                    <Image
                      src="/placeholder.svg?height=400&width=300"
                      alt="Family Tree"
                      width={300}
                      height={400}
                      className="w-full h-auto"
                    />
                  </div>
                  <div className="relative rounded-lg overflow-hidden border">
                    <Image
                      src="/placeholder.svg?height=400&width=300"
                      alt="Custom Zodiac"
                      width={300}
                      height={400}
                      className="w-full h-auto"
                    />
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-16 bg-beige-50">
        <div className="container mx-auto px-4">
          <h2 className="font-playfair text-3xl font-bold text-center mb-12">Our Custom Design Process</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="bg-white">
              <CardContent className="pt-6">
                <div className="h-12 w-12 rounded-full bg-primary text-white flex items-center justify-center text-xl font-bold mb-4">
                  1
                </div>
                <h3 className="font-playfair text-xl font-bold mb-2">Consultation</h3>
                <p className="text-muted-foreground">
                  We discuss your needs, preferences, and the purpose of your custom piece to understand your vision.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white">
              <CardContent className="pt-6">
                <div className="h-12 w-12 rounded-full bg-primary text-white flex items-center justify-center text-xl font-bold mb-4">
                  2
                </div>
                <h3 className="font-playfair text-xl font-bold mb-2">Design Proposal</h3>
                <p className="text-muted-foreground">
                  Ashraf creates a detailed sketch or mockup of your custom design for your approval.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white">
              <CardContent className="pt-6">
                <div className="h-12 w-12 rounded-full bg-primary text-white flex items-center justify-center text-xl font-bold mb-4">
                  3
                </div>
                <h3 className="font-playfair text-xl font-bold mb-2">Handcrafting</h3>
                <p className="text-muted-foreground">
                  Master artisan Ashraf Youssef carefully creates your piece on authentic papyrus using traditional
                  techniques.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white">
              <CardContent className="pt-6">
                <div className="h-12 w-12 rounded-full bg-primary text-white flex items-center justify-center text-xl font-bold mb-4">
                  4
                </div>
                <h3 className="font-playfair text-xl font-bold mb-2">Delivery</h3>
                <p className="text-muted-foreground">
                  Your finished piece is carefully packaged and delivered to you, ready to display or present.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Client Logos */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="font-playfair text-3xl font-bold text-center mb-4">Trusted By</h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            We've created custom papyrus art for prestigious organizations and businesses
          </p>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 items-center justify-items-center opacity-70">
            <div className="h-16 w-32 relative">
              <Image
                src="/placeholder.svg?height=64&width=128"
                alt="Egyptian Karate Federation"
                fill
                className="object-contain"
              />
            </div>
            <div className="h-16 w-32 relative">
              <Image
                src="/placeholder.svg?height=64&width=128"
                alt="McDonald's Egypt"
                fill
                className="object-contain"
              />
            </div>
            <div className="h-16 w-32 relative">
              <Image
                src="/placeholder.svg?height=64&width=128"
                alt="Japanese School in Egypt"
                fill
                className="object-contain"
              />
            </div>
            <div className="h-16 w-32 relative">
              <Image
                src="/placeholder.svg?height=64&width=128"
                alt="Ministry of Tourism"
                fill
                className="object-contain"
              />
            </div>
            <div className="h-16 w-32 relative">
              <Image
                src="/placeholder.svg?height=64&width=128"
                alt="Cairo University"
                fill
                className="object-contain"
              />
            </div>
            <div className="h-16 w-32 relative">
              <Image
                src="/placeholder.svg?height=64&width=128"
                alt="Four Seasons Hotels"
                fill
                className="object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-beige-200 to-beige-100">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-playfair text-3xl font-bold mb-4">Ready to Create Your Custom Papyrus Art?</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Contact us today to discuss your project. Master artisan Ashraf Youssef is ready to bring your vision to
            life with authentic Egyptian craftsmanship.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link href="/contact">Request a Quote</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/shop">Explore Our Collection</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
