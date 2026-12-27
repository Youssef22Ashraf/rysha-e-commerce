import Link from "next/link"
import { Instagram, Facebook, Twitter } from "lucide-react"

const Footer = () => {
  return (
    <footer className="bg-beige-50 border-t">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <h3 className="font-playfair text-xl font-bold">
              Rysha <span className="font-almarai">ريشة</span>
            </h3>
            <p className="text-sm text-muted-foreground">
              Handcrafted Pharaonic & Islamic Art – Made in Egypt. Family artisanship preserving cultural traditions.
            </p>
            <div className="flex space-x-4">
              <Link href="https://instagram.com/rysha0824" target="_blank" rel="noopener noreferrer">
                <Instagram className="h-5 w-5 text-muted-foreground hover:text-primary transition-colors" />
                <span className="sr-only">Instagram</span>
              </Link>
              <Link href="https://facebook.com" target="_blank" rel="noopener noreferrer">
                <Facebook className="h-5 w-5 text-muted-foreground hover:text-primary transition-colors" />
                <span className="sr-only">Facebook</span>
              </Link>
              <Link href="https://twitter.com" target="_blank" rel="noopener noreferrer">
                <Twitter className="h-5 w-5 text-muted-foreground hover:text-primary transition-colors" />
                <span className="sr-only">Twitter</span>
              </Link>
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-4">Shop</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/shop" className="text-muted-foreground hover:text-primary transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/collections/pharaonic"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  Pharaonic Art
                </Link>
              </li>
              <li>
                <Link
                  href="/collections/islamic"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  Islamic Art
                </Link>
              </li>
              <li>
                <Link href="/collections/custom" className="text-muted-foreground hover:text-primary transition-colors">
                  Custom Orders
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium mb-4">Information</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="text-muted-foreground hover:text-primary transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/craftsmanship" className="text-muted-foreground hover:text-primary transition-colors">
                  Craftsmanship
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="text-muted-foreground hover:text-primary transition-colors">
                  Shipping & Returns
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-muted-foreground hover:text-primary transition-colors">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium mb-4">Contact</h4>
            <address className="not-italic text-sm text-muted-foreground space-y-2">
              <p>Cairo, Egypt</p>
              <p>
                <a href="mailto:info@rysha.com" className="hover:text-primary transition-colors">
                  info@rysha.com
                </a>
              </p>
              <p>
                <a href="tel:+201234567890" className="hover:text-primary transition-colors">
                  +20 123 456 7890
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="border-t mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} Rysha. All rights reserved.</p>
          <div className="flex gap-6 text-sm">
            <Link href="/terms" className="text-muted-foreground hover:text-primary transition-colors">
              Terms & Conditions
            </Link>
            <Link href="/privacy" className="text-muted-foreground hover:text-primary transition-colors">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
