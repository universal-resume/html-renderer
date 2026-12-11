# html-renderer
Light Javascript tool that render your json universal-resume into a good looking PDF-Printable HTML page.

## Key features
- Only maintain you resume as a JSON.
- Section are not cut between pages. If a section content is to big, the whole section move to the next page.
- The print mode (be sure to select "No border" option) fit the preview so you PDF looks the same as HTML.

## Templates
Pass `template` to the renderer, or switch it with the button at the top right of the preview (`?template=classic` in the address).
- `chronology` (default): two columns, a colored sidebar with the dates, photo or initials, skills as badges.
- `classic`: one column in the Harvard style, for US and conservative sectors. Serif type, black on white whatever the theme (on purpose, the opposite of `chronology`), no photo, sections under a ruled heading, organization and dates on the same line, consecutive roles at the same organization grouped. Testimonials, birth date, nationality and emoji are left out. Reads top to bottom, as applicant tracking systems do.
- `accent`: one column for everyone, between the two. Sans-serif type, no photo, one accent from the theme's primary color (the bar beside the name, the headings, the bullets, the first skills), keywords as quiet badges, each position on a single heading line with its dates and place.

Templates are independent: each one has its own file and folder, and shares nothing with the others but the page.

`chronology` (in its header) and `accent` (key skills) show the first 10 skill tags, in the order of the list, so it should start with the most important. `classic` lists them all, one line per category.

## How to use
1. Clone this repository and be sure to have NodeJS installed.
2. Replace the `resume.json` file content by your own resume data following the [universal-resume json-schema](https://github.com/universal-resume/json-schema/blob/main/schema.json), or if you prefere the [universal-resume effect-schema](https://github.com/universal-resume/ts-schema/blob/main/src/resume.ts)
3. Run `npm i && npm run serve` at the root folder of this repository
4. Open a browser tab on `http://localhost:5173`

## How to contribute
Feel free to propose fixes or adjustements, or even create another template.
To create a new template:
1. Update the `template.ts` file adding you new template (find a pretty name ;))
2. use the `chronology` template as boilerplate by duplicating the `chronology.ts` file and the `chronology` folder
3. Raise a pull request 