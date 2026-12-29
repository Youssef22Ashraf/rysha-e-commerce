# Arabic fonts

| File                       | Used for                 | Made from                        |
| -------------------------- | ------------------------ | -------------------------------- |
| `arabic-heading.woff2`     | Headings                 | El Messiri, weight 600           |
| `arabic-text.woff2`        | Text                     | IBM Plex Sans Arabic, weight 400 |
| `arabic-text-medium.woff2` | Buttons and strong words | IBM Plex Sans Arabic, weight 500 |

Both fonts are open, and their licences are next to them. The full files are at
[google/fonts](https://github.com/google/fonts/tree/main/ofl).

These files are smaller than the originals, because they hold only the Arabic letters, their marks and the Arabic
punctuation. Numbers, spaces and Latin letters come from the English fonts, so a price looks the same in both
languages. To make them again, use [fontTools](https://fonttools.readthedocs.io):

1. For the heading, fix the weight of El Messiri at 600 with `fontTools.varLib.instancer`.
2. Keep these characters and all layout features with `fontTools.subset`:
   `U+060C,U+061B,U+061F,U+0621-063A,U+0640-0655,U+0660-066C,U+0670,U+0671,U+067E,U+0686,U+06A4,U+06A9,U+06AF,U+06CC`
3. Change the font name inside the file. "Plex" is a reserved name, and the licence does not allow it for a changed
   font.
