# Krishna Bhandari — Data Engineer Portfolio 

**Live site:** [resumeportfolio-sigma.vercel.app](https://resumeportfolio-sigma.vercel.app/)

A personal portfolio and résumé site for a Data Engineer working with Azure and Databricks. It's a single static page with no framework and no build step.

## Sections

| Section | What it shows |
| --- | --- |
| **Hero** | Intro, typed roles, résumé download, and stats such as years in production |
| **About** | Background, with a terminal panel that types out PySpark code |
| **Experience** | Projects at Diggibyte Technologies, in tabs |
| **Pipeline** | An interactive diagram of the production pipeline: select a stage to read its details |
| **Skills** | The toolbox, filterable by category |
| **Certified** | Databricks and other certifications with verify links, plus education |
| **Built** | Side projects (Android apps, a Flask stock analyzer, UI/UX designs) |
| **Contact** | Email, LinkedIn and GitHub |

## Features

- A floating nav bar that highlights the current section
- Light and dark themes, with the choice remembered in the browser
- Experience years and job durations calculated from start dates, so they never go stale
- Project cards that tilt and lift on hover
- A command palette: press `Ctrl` + `K` (or `Cmd` + `K`) to jump to any section
- A Konami-code easter egg
- Fully responsive layout that respects the reduced-motion setting

## Tech

HTML, CSS and vanilla JavaScript. The fonts are Inter, Space Grotesk and JetBrains Mono, loaded from Google Fonts.

## Run locally

There's nothing to install. Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8000
# then open http://localhost:8000
```

## Deployment

The site is hosted on [Vercel](https://resumeportfolio-sigma.vercel.app/) as a static site. Pushing to `main` deploys the new version automatically.

## Files

```
index.html                    page markup
styles.css                    all styles and both themes
main.js                       interactions and animations
Krishna_Bhandari_Resume.pdf   downloadable résumé
REFERENCES.md                 sites and design 
```

## Contact

- Email: [ibhandarikrishna@gmail.com](mailto:ibhandarikrishna@gmail.com)
- LinkedIn: [ibhandarikrishna](https://www.linkedin.com/in/ibhandarikrishna/)
- GitHub: [ibhandarikrishna](https://github.com/ibhandarikrishna)
