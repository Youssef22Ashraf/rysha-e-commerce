"use client"

import type React from "react"

import { createContext, useContext, useState, useEffect } from "react"
import type { Product } from "@/types/product"
import { toast } from "@/hooks/use-toast"

export interface CartItem {
  product: Product
  quantity: number
  selectedSize: string
  selectedColor: string
}

interface CartContextType {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (productId: string, size: string, color: string) => void
  updateQuantity: (productId: string, size: string, color: string, quantity: number) => void
  clearCart: () => void
  subtotal: number
}

const CartContext = createContext<CartContextType>({
  items: [],
  addItem: () => {},
  removeItem: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
  subtotal: 0,
})

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const storedCart = localStorage.getItem("cart")
    if (storedCart) {
      try {
        setItems(JSON.parse(storedCart))
      } catch (error) {
        console.error("Failed to parse cart from localStorage:", error)
      }
    }
  }, [])

  useEffect(() => {
    if (mounted) {
      localStorage.setItem("cart", JSON.stringify(items))
    }
  }, [items, mounted])

  const addItem = (item: CartItem) => {
    setItems((prev) => {
      const existingItemIndex = prev.findIndex(
        (i) =>
          i.product.id === item.product.id &&
          i.selectedSize === item.selectedSize &&
          i.selectedColor === item.selectedColor,
      )

      if (existingItemIndex !== -1) {
        const updatedItems = [...prev]
        updatedItems[existingItemIndex].quantity += item.quantity
        toast({
          title: "Cart updated",
          description: `${item.product.name} quantity updated in your cart.`,
        })
        return updatedItems
      } else {
        toast({
          title: "Added to cart",
          description: `${item.product.name} added to your cart.`,
        })
        return [...prev, item]
      }
    })
  }

  const removeItem = (productId: string, size: string, color: string) => {
    setItems((prev) => {
      const updatedItems = prev.filter(
        (item) => !(item.product.id === productId && item.selectedSize === size && item.selectedColor === color),
      )

      toast({
        title: "Item removed",
        description: "The item has been removed from your cart.",
      })

      return updatedItems
    })
  }

  const updateQuantity = (productId: string, size: string, color: string, quantity: number) => {
    setItems((prev) => {
      return prev.map((item) => {
        if (item.product.id === productId && item.selectedSize === size && item.selectedColor === color) {
          return { ...item, quantity }
        }
        return item
      })
    })
  }

  const clearCart = () => {
    setItems([])
    toast({
      title: "Cart cleared",
      description: "All items have been removed from your cart.",
    })
  }

  const subtotal = items.reduce((total, item) => {
    const sizePrice = item.product.sizes.find((s) => s.name === item.selectedSize)?.price || item.product.price
    return total + sizePrice * item.quantity
  }, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
