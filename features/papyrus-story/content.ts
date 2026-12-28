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
