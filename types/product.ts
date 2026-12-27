export interface Product {
  id: string
  name: string
  slug: string
  description: string
  price: number
  images: string[]
  category: string
  artist: string
  sizes: {
    name: string
    price: number
  }[]
  colors: {
    name: string
    value: string
  }[]
  isNew?: boolean
  featured?: boolean
}
