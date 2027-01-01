import { translated } from "@/core/locale"

export const workText = translated({
  en: {
    title: "To make",
    summary: (pieces: string, orders: string) => `${pieces} for ${orders}, the most urgent first`,
    nothing: "Everything is made. New work appears here when an order is confirmed.",
    groups: {
      late: "Late",
      week: "In the next 7 days",
      later: "Later",
      noDay: "Without a day",
    },
    due: (day: string) => `For ${day}`,
    ordered: (day: string) => `Ordered on ${day}`,
    order: (number: string) => `Order ${number}`,
    nameInside: "Name in the cartouche",
    fromShelf: "It is on the shelf. Take it from there.",
    together: "The same pieces together",
    togetherText: "So one stencil and one colour can be used for all of them at once.",
    photoOf: (title: string) => `Photo: ${title}`,
  },
  ar: {
    title: "للتنفيذ",
    summary: (pieces: string, orders: string) => `${pieces} لعدد ${orders}، الأقرب موعدًا أولًا`,
    nothing: "لا يوجد عمل متبقٍّ. يظهر العمل الجديد هنا عند تأكيد الطلب.",
    groups: {
      late: "متأخر",
      week: "خلال 7 أيام",
      later: "بعد ذلك",
      noDay: "بدون موعد",
    },
    due: (day: string) => `الموعد ${day}`,
    ordered: (day: string) => `طُلب في ${day}`,
    order: (number: string) => `الطلب ${number}`,
    nameInside: "الاسم داخل الخرطوش",
    fromShelf: "القطعة جاهزة على الرف. خذها من هناك.",
    together: "القطع المتشابهة معًا",
    togetherText: "ليُستخدم الشبلون واللون نفسه لها كلها مرة واحدة.",
    photoOf: (title: string) => `صورة: ${title}`,
  },
})
