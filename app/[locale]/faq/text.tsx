import { Link } from "@/components/link"
import { translated } from "@/core/locale"

import { SizeGuide } from "./size-guide"

export const faqText = translated({
  en: {
    title: "Questions and answers",
    description: "How to order from Rysha, which size to choose, and how to look after papyrus.",
    missing: "Did we miss your question?",
    topics: {
      ordering: {
        title: "Ordering",
        questions: [
          {
            question: "How do I order?",
            answer:
              "Add the pieces you like to your cart. On the last page, copy your order and send it to us as an Instagram message. We reply with the delivery time and how to pay.",
          },
          {
            question: "Can I pay on this site?",
            answer: "Not yet. We tell you how to pay when we answer your order.",
          },
          {
            question: "Do you deliver to me?",
            answer: "Write your city and country in your message, and we will tell you before you pay.",
          },
        ],
      },
      sizes: {
        title: "Sizes and papyrus",
        questions: [
          {
            question: "Which size should I choose?",
            answer: (
              <>
                <p>The page of every piece shows its sizes on a wall, above a sofa. This table helps too.</p>
                <SizeGuide />
              </>
            ),
          },
          {
            question: "What is papyrus?",
            answer: (
              <p>
                Not paper, but a plant. Its stem is cut into strips, laid in two layers and pressed. See{" "}
                <Link href="/how-papyrus-is-made">how papyrus is made</Link>, and how the light shows if a
                sheet is real.
              </p>
            ),
          },
          {
            question: "What is the difference between natural and aged papyrus?",
            answer: "Natural papyrus is lighter. Aged papyrus is darker, with a golden tone.",
          },
          {
            question: "Will my piece look exactly like the photo?",
            answer:
              "Almost. Papyrus is a plant, so the fibres and the colour are a little different in every sheet.",
          },
        ],
      },
      custom: {
        title: "Custom work",
        questions: [
          {
            question: "Can you make something that is not in the shop?",
            answer: (
              <p>
                Yes. We make certificates, menus, invitations, and names in hieroglyphs or Arabic. See{" "}
                <Link href="/custom">custom work</Link>.
              </p>
            ),
          },
          {
            question: "Can you write a name in hieroglyphs?",
            answer: (
              <p>
                Yes, from English or Arabic letters.{" "}
                <Link href="/name-in-hieroglyphs">Write the name here</Link> to see its signs and to order it
                on papyrus.
              </p>
            ),
          },
          {
            question: "What should I send you?",
            answer:
              "Tell us what it is for, the size, how many you need and when you need them. A logo or a picture of something you like helps too.",
          },
        ],
      },
      care: {
        title: "Looking after papyrus",
        questions: [
          {
            question: "How do I keep it beautiful?",
            answer: (
              <ul>
                <li>Hang it away from direct sunlight. Light fades colours, and that cannot be undone.</li>
                <li>Keep it away from damp and heat, such as a bathroom, a stove or a heater.</li>
                <li>Frame it with a border or spacer, so the papyrus does not touch the glass.</li>
                <li>Hold it with clean, dry hands. Do not fold it, and never clean it with water.</li>
              </ul>
            ),
          },
        ],
      },
    },
  },
  ar: {
    title: "أسئلة وأجوبة",
    description: "كيف تطلب من ريشة، وأي مقاس تختار، وكيف تعتني بالبردي.",
    missing: "لم تجد سؤالك؟",
    topics: {
      ordering: {
        title: "الطلب",
        questions: [
          {
            question: "كيف أطلب؟",
            answer:
              "أضف القطع التي تعجبك إلى السلة. في الصفحة الأخيرة، انسخ طلبك وأرسله لنا في رسالة على إنستجرام. نرد عليك بموعد التوصيل وطريقة الدفع.",
          },
          {
            question: "هل يمكنني الدفع على هذا الموقع؟",
            answer: "ليس بعد. نخبرك بطريقة الدفع عندما نرد على طلبك.",
          },
          {
            question: "هل توصلون إلى مدينتي؟",
            answer: "اكتب مدينتك وبلدك في رسالتك، وسنخبرك قبل أن تدفع.",
          },
        ],
      },
      sizes: {
        title: "المقاسات والبردي",
        questions: [
          {
            question: "أي مقاس أختار؟",
            answer: (
              <>
                <p>تعرض صفحة كل قطعة مقاساتها على جدار فوق أريكة. وهذا الجدول يساعدك أيضًا.</p>
                <SizeGuide />
              </>
            ),
          },
          {
            question: "ما هو البردي؟",
            answer: (
              <p>
                ليس ورقًا، بل نبات. تُقطع ساقه إلى شرائح توضع في طبقتين وتُضغط. شاهد{" "}
                <Link href="/how-papyrus-is-made">كيف يُصنع البردي</Link>، وكيف يكشف الضوء الورقة الحقيقية.
              </p>
            ),
          },
          {
            question: "ما الفرق بين البردي الطبيعي والبردي المعتّق؟",
            answer: "البردي الطبيعي أفتح لونًا. والبردي المعتّق أغمق، بلون يميل إلى الذهبي.",
          },
          {
            question: "هل ستشبه قطعتي الصورة تمامًا؟",
            answer: "تقريبًا. البردي نبات، لذلك تختلف الألياف واللون قليلًا من ورقة إلى أخرى.",
          },
        ],
      },
      custom: {
        title: "طلبات خاصة",
        questions: [
          {
            question: "هل تصنعون شيئًا غير موجود في المتجر؟",
            answer: (
              <p>
                نعم. نصنع الشهادات وقوائم الطعام والدعوات، والأسماء بالهيروغليفية أو بالعربية. شاهد{" "}
                <Link href="/custom">الطلبات الخاصة</Link>.
              </p>
            ),
          },
          {
            question: "هل تكتبون الأسماء بالهيروغليفية؟",
            answer: (
              <p>
                نعم. <Link href="/name-in-hieroglyphs">اكتب الاسم هنا</Link> بحروف عربية أو إنجليزية لترى
                علاماته وتطلبه على بردية.
              </p>
            ),
          },
          {
            question: "ماذا أرسل لكم؟",
            answer:
              "أخبرنا بالمناسبة والمقاس والعدد والموعد الذي تحتاج فيه إلى القطع. ويساعدنا أيضًا شعار أو صورة لشيء يعجبك.",
          },
        ],
      },
      care: {
        title: "العناية بالبردي",
        questions: [
          {
            question: "كيف أحافظ على جمال القطعة؟",
            answer: (
              <ul>
                <li>علّقها بعيدًا عن ضوء الشمس المباشر. فالألوان تبهت في الضوء، ولا يمكن إصلاح ذلك.</li>
                <li>أبعدها عن الرطوبة والحرارة، مثل الحمام والموقد والمدفأة.</li>
                <li>ضعها في إطار بحاشية من الورق المقوى أو فاصل، حتى لا يلامس البردي الزجاج.</li>
                <li>أمسكها بيدين نظيفتين جافتين. لا تطوها، ولا تنظفها بالماء أبدًا.</li>
              </ul>
            ),
          },
        ],
      },
    },
  },
})
