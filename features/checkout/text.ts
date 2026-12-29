import { translated } from "@/core/locale"

export const checkoutText = translated({
  en: {
    title: "Send your order",
    intro: "You cannot pay on this site yet. Send us your order on Instagram instead. It takes a minute.",
    opening: "Opening your order…",
    copyStep: "1. Copy your order",
    yourOrder: "Your order",
    howToCopy: "One tap copies everything on the sheet as a message.",
    copy: "Copy order",
    copied: "Your order is copied",
    copyByHand:
      "Your browser did not allow copying. Here is the message, already selected, so you can copy it yourself.",
    sendStep: "2. Send it to us",
    howToSend:
      "Open our Instagram page, choose Message, and paste your order. We will reply with the delivery time and how to pay.",
    openInstagram: "Open Instagram",
  },
  ar: {
    title: "أرسل طلبك",
    intro: "لا يمكن الدفع على هذا الموقع بعد. أرسل لنا طلبك على إنستجرام، ولن يستغرق ذلك أكثر من دقيقة.",
    opening: "نفتح طلبك…",
    copyStep: "1. انسخ طلبك",
    yourOrder: "طلبك",
    howToCopy: "ضغطة واحدة تنسخ كل ما في الورقة على شكل رسالة.",
    copy: "انسخ الطلب",
    copied: "تم نسخ طلبك",
    copyByHand: "لم يسمح المتصفح بالنسخ. هذه هي الرسالة، ونصها محدد الآن، ويمكنك نسخه بنفسك.",
    sendStep: "2. أرسله إلينا",
    howToSend: "افتح صفحتنا على إنستجرام، واختر «مراسلة»، والصق طلبك. سنرد عليك بموعد التوصيل وطريقة الدفع.",
    openInstagram: "افتح إنستجرام",
  },
})

/** The words of the message that the customer sends us. */
export const messageText = translated({
  en: {
    greeting: "Hello Rysha, I would like to order:",
    name: (name: string) => `Name in the cartouche: ${name}`,
    quantity: (quantity: number, price: string) => `Quantity ${quantity}: ${price}`,
    subtotal: (price: string) => `Subtotal: ${price}`,
    delivery: (price: string) => `Delivery: ${price}`,
    total: (price: string) => `Total: ${price}`,
  },
  ar: {
    greeting: "مرحبًا ريشة، أود أن أطلب:",
    name: (name) => `الاسم داخل الخرطوش: ${name}`,
    quantity: (quantity, price) => `الكمية ${quantity}: ${price}`,
    subtotal: (price) => `المجموع الفرعي: ${price}`,
    delivery: (price) => `التوصيل: ${price}`,
    total: (price) => `الإجمالي: ${price}`,
  },
})
