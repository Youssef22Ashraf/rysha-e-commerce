import Image from "next/image"
import Link from "next/link"
import { Instagram } from "lucide-react"

const InstagramFeed = () => {
  // Mock Instagram posts based on the provided screenshots
  const instagramPosts = [
    {
      id: "1",
      image: "/placeholder.svg?height=600&width=600",
      caption: "Pharaonic cartouche and the Lotus. Artist: Ashraf Youssef. Size: 20*30cm",
      likes: 8,
      date: "November 15, 2024",
    },
    {
      id: "2",
      image: "/placeholder.svg?height=600&width=600",
      caption: "Pharaonic cartouche, the Lotus and Horus. Artist: Ashraf Youssef. Size: 20*30cm",
      likes: 1,
      date: "November 21, 2024",
    },
    {
      id: "3",
      image: "/placeholder.svg?height=600&width=600",
      caption: "The Zodiac. Available in: 20*30 / 30*40 / 40*60/ 70*100cm",
      likes: 1,
      date: "August 31, 2024",
    },
    {
      id: "4",
      image: "/placeholder.svg?height=600&width=600",
      caption: "Ankh (key of life). Size: 20*30cm",
      likes: 11,
      date: "April 2, 2025",
    },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {instagramPosts.map((post) => (
        <Link
          key={post.id}
          href="https://instagram.com/rysha0824"
          target="_blank"
          rel="noopener noreferrer"
          className="group relative aspect-square overflow-hidden rounded-md"
        >
          <Image
            src={post.image || "/placeholder.svg"}
            alt={post.caption}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
            <Instagram className="text-white h-8 w-8" />
          </div>
        </Link>
      ))}
    </div>
  )
}

export default InstagramFeed
