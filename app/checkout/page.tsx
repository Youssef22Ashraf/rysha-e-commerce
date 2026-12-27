"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ChevronRight, CreditCard, Landmark, Wallet } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { useCart } from "@/hooks/use-cart"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function CheckoutPage() {
  const { items, subtotal } = useCart()
  const [paymentMethod, setPaymentMethod] = useState("credit-card")

  const shipping = 15
  const total = subtotal + shipping

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
        <p className="mb-8">You need to add items to your cart before checking out.</p>
        <Button asChild>
          <Link href="/shop">Shop Now</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex items-center text-sm text-muted-foreground mb-8">
        <Link href="/" className="hover:text-primary">
          Home
        </Link>
        <ChevronRight className="h-4 w-4 mx-2" />
        <Link href="/cart" className="hover:text-primary">
          Cart
        </Link>
        <ChevronRight className="h-4 w-4 mx-2" />
        <span className="text-foreground">Checkout</span>
      </div>

      <h1 className="font-playfair text-3xl font-bold mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          {/* Shipping Information */}
          <div className="space-y-6">
            <h2 className="text-xl font-medium">Shipping Information</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="first-name">First Name</Label>
                <Input id="first-name" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="last-name">Last Name</Label>
                <Input id="last-name" className="mt-1" />
              </div>
            </div>

            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" className="mt-1" />
            </div>

            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" type="tel" className="mt-1" />
            </div>

            <div>
              <Label htmlFor="address">Street Address</Label>
              <Input id="address" className="mt-1" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="city">City</Label>
                <Input id="city" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="state">State/Province</Label>
                <Input id="state" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="zip">Postal Code</Label>
                <Input id="zip" className="mt-1" />
              </div>
            </div>

            <div>
              <Label htmlFor="country">Country</Label>
              <Select defaultValue="egypt">
                <SelectTrigger id="country" className="mt-1">
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="egypt">Egypt</SelectItem>
                  <SelectItem value="usa">United States</SelectItem>
                  <SelectItem value="uk">United Kingdom</SelectItem>
                  <SelectItem value="canada">Canada</SelectItem>
                  <SelectItem value="australia">Australia</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator />

          {/* Payment Method */}
          <div className="space-y-6">
            <h2 className="text-xl font-medium">Payment Method</h2>

            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
              <div className="flex items-center space-x-2 rounded-md border p-4">
                <RadioGroupItem value="credit-card" id="credit-card" />
                <Label htmlFor="credit-card" className="flex items-center gap-2 cursor-pointer">
                  <CreditCard className="h-5 w-5" />
                  Credit/Debit Card
                </Label>
              </div>

              <div className="flex items-center space-x-2 rounded-md border p-4">
                <RadioGroupItem value="bank-transfer" id="bank-transfer" />
                <Label htmlFor="bank-transfer" className="flex items-center gap-2 cursor-pointer">
                  <Landmark className="h-5 w-5" />
                  Bank Transfer
                </Label>
              </div>

              <div className="flex items-center space-x-2 rounded-md border p-4">
                <RadioGroupItem value="cash-on-delivery" id="cash-on-delivery" />
                <Label htmlFor="cash-on-delivery" className="flex items-center gap-2 cursor-pointer">
                  <Wallet className="h-5 w-5" />
                  Cash on Delivery
                </Label>
              </div>
            </RadioGroup>

            {paymentMethod === "credit-card" && (
              <div className="space-y-4 mt-4">
                <div>
                  <Label htmlFor="card-number">Card Number</Label>
                  <Input id="card-number" placeholder="1234 5678 9012 3456" className="mt-1" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="expiry">Expiry Date</Label>
                    <Input id="expiry" placeholder="MM/YY" className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="cvc">CVC</Label>
                    <Input id="cvc" placeholder="123" className="mt-1" />
                  </div>
                </div>

                <div>
                  <Label htmlFor="name-on-card">Name on Card</Label>
                  <Input id="name-on-card" className="mt-1" />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="rounded-lg border p-6 space-y-6 sticky top-24">
            <h2 className="font-medium text-lg">Order Summary</h2>

            <div className="space-y-4">
              {items.map((item) => {
                const sizePrice =
                  item.product.sizes.find((s) => s.name === item.selectedSize)?.price || item.product.price

                return (
                  <div key={`${item.product.id}-${item.selectedSize}-${item.selectedColor}`} className="flex gap-4">
                    <div className="relative h-16 w-16 overflow-hidden rounded-md border">
                      <Image
                        src={item.product.images[0] || "/placeholder.svg"}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium line-clamp-1">{item.product.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.selectedSize}, {item.selectedColor}
                      </p>
                      <div className="flex justify-between mt-1">
                        <p className="text-sm">Qty: {item.quantity}</p>
                        <p className="font-medium">${(sizePrice * item.quantity).toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                )
              })}

              <Separator />

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>${shipping.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-medium">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <Button className="w-full" size="lg">
              Place Order
            </Button>

            <div className="text-center text-xs text-muted-foreground">
              <p>By placing your order, you agree to our</p>
              <p className="mt-1">
                <Link href="/terms" className="underline">
                  Terms & Conditions
                </Link>
                {" and "}
                <Link href="/privacy" className="underline">
                  Privacy Policy
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
