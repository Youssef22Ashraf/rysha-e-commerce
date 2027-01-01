import { translated } from "@/core/locale"

export const peopleText = translated({
  en: {
    title: "People",
    text: "Everybody who can open this dashboard, and what they may do. Changes here need a sign-in from the last 10 minutes.",
    invite: "Invite somebody",
    inviteText: "You get a link to send. It works once, within two days.",
    email: "Email address",
    role: "Role",
    makeLink: "Make the link",

    linkTitle: "Send this link only to this person",
    linkText: "Whoever opens it gets in, so do not post it in a group. It works once, within two days.",
    link: "Link",
    copy: "Copy",
    copied: "Copied",
    done: "Done",

    you: "This is you",
    off: "Switched off",
    twoSteps: "Two-step sign-in is on",
    noTwoSteps: "Two-step sign-in is off",
    lastSignIn: (moment: string) => `Last sign-in: ${moment}`,
    notSignedIn: "Not signed in now",

    changeRole: "Change the role",
    roleSaved: "The role is changed",
    newPassword: "New password link",
    newPasswordText: (name: string) =>
      `For ${name}, after losing the password or the phone. The old password works until the link is used.`,
    switchOff: "Switch off",
    switchOffText: (name: string) =>
      `${name} is signed out everywhere at once, and cannot get in. Everything they did stays in the history.`,
    switchOn: "Switch on again",
    switchedOff: "The account is switched off",
    switchedOn: "The account is switched on again",

    waiting: "Invited, not here yet",
    until: (moment: string) => `The link works until ${moment}`,
    newLink: "Make a new link",
    oldLink: "The old link stops working.",
  },
  ar: {
    title: "الأشخاص",
    text: "كل من يستطيع فتح لوحة التحكم، وما يُسمح له به. يحتاج التغيير هنا إلى تسجيل دخول خلال آخر 10 دقائق.",
    invite: "ادعُ شخصًا",
    inviteText: "ستحصل على رابط ترسله إليه. يعمل مرة واحدة خلال يومين.",
    email: "البريد الإلكتروني",
    role: "الدور",
    makeLink: "أنشئ الرابط",

    linkTitle: "أرسل هذا الرابط إلى هذا الشخص فقط",
    linkText: "من يفتح الرابط يدخل، فلا تنشره في مجموعة. يعمل مرة واحدة خلال يومين.",
    link: "الرابط",
    copy: "انسخ",
    copied: "تم النسخ",
    done: "تم",

    you: "هذا أنت",
    off: "موقوف",
    twoSteps: "الدخول بخطوتين مفعّل",
    noTwoSteps: "الدخول بخطوتين غير مفعّل",
    lastSignIn: (moment: string) => `آخر دخول: ${moment}`,
    notSignedIn: "غير مسجّل الدخول الآن",

    changeRole: "غيّر الدور",
    roleSaved: "تم تغيير الدور",
    newPassword: "رابط كلمة مرور جديدة",
    newPasswordText: (name: string) =>
      `من أجل ${name} عند فقدان كلمة المرور أو الهاتف. تبقى كلمة المرور القديمة صالحة حتى يُستخدم الرابط.`,
    switchOff: "أوقف الحساب",
    switchOffText: (name: string) =>
      `يخرج ${name} من كل الأجهزة فورًا ولا يستطيع الدخول. يبقى كل ما فعله في سجل التغييرات.`,
    switchOn: "فعّل الحساب من جديد",
    switchedOff: "تم إيقاف الحساب",
    switchedOn: "تم تفعيل الحساب من جديد",

    waiting: "دعوات لم تُستخدم بعد",
    until: (moment: string) => `يعمل الرابط حتى ${moment}`,
    newLink: "أنشئ رابطًا جديدًا",
    oldLink: "ويتوقف الرابط القديم عن العمل.",
  },
})
