import { translated } from "@/core/locale"
import type { Channel, ExpenseKind, OrderStep, PaymentMethod, PaymentState } from "@/core/order"
import type { Role } from "@/core/permissions"
import type { Problem } from "@/core/problems"

/** Words that appear all over the dashboard. */
export const dashboardText = translated({
  en: {
    dashboard: "Dashboard",
    menu: "Dashboard",
    openMenu: "Open menu",
    overview: "Overview",
    orders: "Orders",
    work: "To make",
    pieces: "Pieces",
    money: "Money",
    people: "People",
    history: "History",
    account: "My account",
    toShop: "Open the shop",
    signOut: "Sign out",
    example: "Example shop: these orders and this money are invented.",
    save: "Save",
    saving: "Saving…",
    cancel: "Cancel",
    close: "Close",
    optional: "optional",
    showTable: "Show as table",
    showChart: "Show as chart",
    download: "Download for Excel",
    nothingYet: "Nothing here yet.",
    newer: "Newer",
    older: "Older",
    pages: "More pages",
    none: "None",
    yes: "Yes",
    no: "No",
  },
  ar: {
    dashboard: "لوحة التحكم",
    menu: "لوحة التحكم",
    openMenu: "افتح القائمة",
    overview: "نظرة عامة",
    orders: "الطلبات",
    work: "للتنفيذ",
    pieces: "القطع",
    money: "الفلوس",
    people: "الأشخاص",
    history: "سجل التغييرات",
    account: "حسابي",
    toShop: "افتح المتجر",
    signOut: "تسجيل الخروج",
    example: "متجر تجريبي: هذه الطلبات والمبالغ ليست حقيقية.",
    save: "حفظ",
    saving: "جارٍ الحفظ…",
    cancel: "إلغاء",
    close: "إغلاق",
    optional: "اختياري",
    showTable: "اعرض كجدول",
    showChart: "اعرض كرسم",
    download: "تنزيل لبرنامج إكسل",
    nothingYet: "لا يوجد شيء هنا بعد.",
    newer: "الأحدث",
    older: "الأقدم",
    pages: "صفحات أخرى",
    none: "لا يوجد",
    yes: "نعم",
    no: "لا",
  },
})

/** What a person reads when a change did not work. */
export const problemText = translated<Record<Problem | "no-connection", string>>({
  en: {
    "no-connection": "There is no connection. Nothing was saved. Try again in a moment.",
    "signed-out": "You are signed out. Sign in again, then repeat this.",
    "ask-again": "This change needs a new sign-in. Sign out, sign in again, and repeat it within 10 minutes.",
    forbidden: "Your account may not do this. Ask an owner.",
    invalid: "Something is missing or wrong. Look at the marked fields.",
    unexpected: "Something went wrong, and nothing was saved. Try again.",
    "too-busy": "Somebody else is changing the same thing. Nothing was saved. Try again.",
    "changed-meanwhile": "Somebody else has just changed this. Look at the new state, then decide.",
    "not-found": "This no longer exists.",
    "last-owner": "The shop needs at least one owner.",
    "not-yourself": "You cannot change your own role. Another owner can.",
    "email-taken": "Somebody with this email address is already here.",
    "link-invalid": "This link was used already or is older than two days. Ask an owner for a new one.",
    "password-short": "The password needs at least 12 characters. Three or four words are easy to remember.",
    "password-leaked": "This password was stolen from another website before. Choose a different one.",
    "not-enough-stock": "There are not enough finished pieces on the shelf.",
    "step-not-possible": "This order cannot go to that step.",
    "payment-too-high": "This is more than the customer still has to pay.",
    "refund-too-high": "This is more than the customer has paid.",
    "reference-used": "This transfer number was written down before.",
    "name-taken": "This name is already used. Names need a few English letters as well.",
    "size-taken": "This size is there twice.",
  },
  ar: {
    "no-connection": "لا يوجد اتصال. لم يُحفظ شيء. حاول بعد لحظات.",
    "signed-out": "تم تسجيل خروجك. سجّل الدخول ثم أعد المحاولة.",
    "ask-again": "هذا التغيير يحتاج إلى تسجيل دخول جديد. اخرج وسجّل الدخول، ثم أعده خلال 10 دقائق.",
    forbidden: "حسابك لا يسمح بذلك. اطلب من أحد المالكين.",
    invalid: "هناك شيء ناقص أو غير صحيح. راجع الخانات المحددة.",
    unexpected: "حدث خطأ ولم يُحفظ شيء. حاول مرة أخرى.",
    "too-busy": "هناك شخص آخر يغيّر الشيء نفسه. لم يُحفظ شيء. حاول مرة أخرى.",
    "changed-meanwhile": "غيّر شخص آخر هذا الآن. راجع الوضع الجديد ثم قرر.",
    "not-found": "هذا لم يعد موجودًا.",
    "last-owner": "يحتاج المتجر إلى مالك واحد على الأقل.",
    "not-yourself": "لا يمكنك تغيير دورك بنفسك. يمكن لمالك آخر أن يفعل ذلك.",
    "email-taken": "يوجد شخص بهذا البريد الإلكتروني بالفعل.",
    "link-invalid": "استُخدم هذا الرابط من قبل أو مر عليه أكثر من يومين. اطلب رابطًا جديدًا من أحد المالكين.",
    "password-short": "تحتاج كلمة المرور إلى 12 حرفًا على الأقل. ثلاث أو أربع كلمات يسهل تذكرها.",
    "password-leaked": "سُرقت كلمة المرور هذه من موقع آخر من قبل. اختر غيرها.",
    "not-enough-stock": "لا توجد قطع جاهزة كافية على الرف.",
    "step-not-possible": "لا يمكن نقل الطلب إلى هذه الخطوة.",
    "payment-too-high": "هذا أكثر من المبلغ المتبقي على العميل.",
    "refund-too-high": "هذا أكثر مما دفعه العميل.",
    "reference-used": "سُجل رقم التحويل هذا من قبل.",
    "name-taken": "هذا الاسم مستخدم بالفعل. ويحتاج الاسم الإنجليزي إلى حروف إنجليزية.",
    "size-taken": "هذا المقاس مكرر.",
  },
})

export const stepNames = translated<Record<OrderStep, string>>({
  en: {
    new: "New",
    confirmed: "Confirmed",
    preparing: "Being made",
    ready: "Ready",
    sent: "On its way",
    delivered: "Delivered",
    cancelled: "Cancelled",
    returned: "Returned",
  },
  ar: {
    new: "جديد",
    confirmed: "مؤكد",
    preparing: "قيد التنفيذ",
    ready: "جاهز",
    sent: "في الطريق",
    delivered: "تم التسليم",
    cancelled: "ملغي",
    returned: "مرتجع",
  },
})

export const channelNames = translated<Record<Channel, string>>({
  en: {
    instagram: "Instagram",
    whatsapp: "WhatsApp",
    facebook: "Facebook",
    website: "Website",
    workshop: "Workshop visit",
    market: "Market or exhibition",
    other: "Another way",
  },
  ar: {
    instagram: "إنستجرام",
    whatsapp: "واتساب",
    facebook: "فيسبوك",
    website: "الموقع",
    workshop: "زيارة الورشة",
    market: "معرض أو سوق",
    other: "طريقة أخرى",
  },
})

export const methodNames = translated<Record<PaymentMethod, string>>({
  en: {
    cash: "Cash",
    instapay: "InstaPay",
    wallet: "Mobile wallet",
    bank: "Bank transfer",
    card: "Card",
  },
  ar: {
    cash: "نقدًا",
    instapay: "إنستاباي",
    wallet: "محفظة الموبايل",
    bank: "تحويل بنكي",
    card: "بطاقة",
  },
})

export const expenseNames = translated<Record<ExpenseKind, string>>({
  en: {
    materials: "Papyrus, colours, stencils",
    frames: "Frames and glass",
    delivery: "Delivery",
    advertising: "Advertising",
    wages: "Wages",
    fees: "Fees",
    tools: "Tools",
    other: "Other",
  },
  ar: {
    materials: "بردي وألوان وشبلونات",
    frames: "براويز وزجاج",
    delivery: "شحن وتوصيل",
    advertising: "إعلانات",
    wages: "أجور",
    fees: "رسوم",
    tools: "أدوات",
    other: "أخرى",
  },
})

export const paymentStateNames = translated<Record<PaymentState, string>>({
  en: {
    unpaid: "Not paid",
    part: "Partly paid",
    paid: "Paid",
    "give-back": "Money to give back",
    nothing: "Nothing to pay",
  },
  ar: {
    unpaid: "لم يُدفع",
    part: "مدفوع جزئيًا",
    paid: "مدفوع",
    "give-back": "مبلغ يجب رده",
    nothing: "لا يوجد مبلغ",
  },
})

export const roleNames = translated<Record<Role, { name: string; rights: string }>>({
  en: {
    owner: { name: "Owner", rights: "Sees and changes everything, including money and people." },
    staff: {
      name: "Staff",
      rights: "Orders, payments and stock. No totals, no prices to change, no people.",
    },
    artist: {
      name: "Artist",
      rights: "Only what has to be made. No names, phones, addresses or prices of customers.",
    },
  },
  ar: {
    owner: { name: "مالك", rights: "يرى كل شيء ويغيّره، بما في ذلك الفلوس والأشخاص." },
    staff: {
      name: "موظف",
      rights: "الطلبات والمدفوعات والمخزون. لا يرى الإجماليات ولا يغيّر الأسعار أو الأشخاص.",
    },
    artist: {
      name: "فنان",
      rights: "يرى ما يجب تنفيذه فقط، دون أسماء العملاء أو هواتفهم أو عناوينهم أو الأسعار.",
    },
  },
})
