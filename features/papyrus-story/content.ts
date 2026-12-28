import { pageLink, type PageLink } from "@/lib/links"

export interface StoryStep {
  readonly title: string
  readonly text: string
  readonly link?: PageLink
}

/** Every step has its own scene in `tell-story.ts`. */
export const storySteps: readonly StoryStep[] = [
  {
    title: "A plant that stands in water",
    text: "Papyrus grows in marshes and at the edge of lakes, four or five metres high. Its stem is not round. It has three sides.",
  },
  {
    title: "Only the inside is used",
    text: "The stem is cut, and its green skin comes off. What stays is the pale inside.",
  },
  {
    title: "Long, thin strips",
    text: "The inside is cut into strips. They should all be about the same length and thickness.",
  },
  {
    title: "A few days in water",
    text: "The water softens the strips and wakes up the juice of the plant. That juice will be the glue.",
  },
  {
    title: "Two layers that cross",
    text: "One layer runs down, the other runs across it. Each strip covers the edge of the one before it by about a millimetre.",
  },
  {
    title: "Pressed until it is dry",
    text: "The sheet lies between cloths in a press, for a few days. The cloths are changed every day. When the sheet comes out, the two layers have become one.",
  },
  {
    title: "Then comes the paint",
    text: "Our artist draws the lines in ink and fills them with colour, by hand. And the plant is back, as a picture.",
    link: pageLink("See all pieces", "/shop"),
  },
]

export const history = [
  { year: "About 3000 BC", text: "Egyptians already write on papyrus." },
  {
    year: "About 2560 BC",
    text: "Merer, an official, keeps a diary of the boats that bring stone for the Great Pyramid. It is the oldest papyrus with writing found so far.",
  },
  { year: "About AD 1100", text: "Paper has taken its place, and the craft is forgotten." },
  {
    year: "1960s",
    text: "Hassan Ragab, an Egyptian engineer, plants papyrus by the Nile again and finds out how to make sheets.",
  },
  {
    year: "1970s",
    text: "The farmers of al-Qaramous, a village in the Nile Delta, take up the craft. Hundreds of farms there come to live from papyrus.",
  },
] as const

/** Every fact in the story comes from one of these. */
export const sources = [
  {
    title: "Papyrus Making 101, University of Michigan Library",
    url: "https://apps.lib.umich.edu/files/collections/papyrus/exhibits/papyrus_making/pm_intro.html",
  },
  {
    title: "Papyrus, Cornell University Library",
    url: "https://chinapreservationtutorial.library.cornell.edu/content/papyrus",
  },
  {
    title: "The Return of Papyrus, Aramco World, 1973",
    url: "https://archive.aramcoworld.com/issue/197304/the.return.of.papyrus.htm",
  },
  {
    title: "Egypt’s papyrus art struggles, Africanews, 2021",
    url: "https://www.africanews.com/2021/08/09/egypt-s-papyrus-art-struggles-amid-tourism-slump/",
  },
  {
    title: "The sacred art of papyrus, Gulf News",
    url: "https://gulfnews.com/general/the-sacred-art-of-papyrus-1.756756",
  },
  { title: "Cyperus papyrus, Wikipedia", url: "https://en.wikipedia.org/wiki/Cyperus_papyrus" },
  { title: "Diary of Merer, Wikipedia", url: "https://en.wikipedia.org/wiki/Diary_of_Merer" },
] as const
