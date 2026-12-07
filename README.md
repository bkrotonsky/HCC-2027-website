# HCC-2027-website

NAU Hydropower Collegiate Competition (HCC27) capstone site. Static HTML/CSS/JS, no build step.

## Pages
- `index.html` Home
- `team.html` Team. Each card has an **Individual Deliverables** link to that person's row on the Documents page.
- `documents.html` Documents (locked behind the admin login), two tabs:
  - **Team Deliverables**: First Semester and Second Semester
  - **Individual Deliverables**: Semester > person > document. Each person links back to their Team card.
- `gallery.html` Gallery, two tabs:
  - **Capstone**: class deliverables (AutoCAD drawing, prototypes), each with two photos and a PDF
  - **Competition**: article-style posts, newest first

Tabs can be linked directly: `gallery.html#competition`, `documents.html#individual`, `documents.html#individual-ben-krotonsky`.

## Quick guide: you almost never need to touch code
| I want to... | Do this |
|---|---|
| Replace a document | Upload the PDF to `documents/` with the **exact file name** listed below. It overwrites the placeholder. |
| Replace a Capstone gallery PDF | Upload to `capstone-pdfs/` with the exact name listed below. |
| Replace a Capstone gallery photo | Put the image in `images/capstone/` with the exact name listed below. `.jpg`, `.jpeg`, `.png` and `.webp` all work (same name). |
| Replace a team photo / home photo / post cover | Put the image at the same path, same name. The extension can be `.jpg`, `.jpeg`, `.png` or `.webp`. |
| Add a Competition post | Add an entry to `POSTS` in `js/gallery.js`, drop its cover image in `images/gallery/`. |
| Rename a card, or add/remove a document | Edit the lists at the top of `js/admin.js` (team documents, individual titles). File names follow from the names automatically. |
| Add another Capstone gallery item | Copy a block in `CAPSTONE` in `js/gallery.js`. |

A missing image shows a grey placeholder that prints the exact path it wants, so you can see what is still needed.

## Unlocking documents
Click the invisible bubble in the bottom-left corner of any page and log in. See `js/admin.js`.
The gate is client-side only; restrict `documents/` on the server for real protection.
While unlocked, **Manage documents** lists every document with the file name it expects, and can rename a PDF you pick so it is ready to upload (nothing is uploaded from the page).
`capstone-pdfs/` is meant to be public (it belongs to the public Gallery); `documents/` is the folder to restrict.

## File names

### documents/ (team deliverables)
File name = card name, lowercase, with dashes.
| File |
|---|
| `documents/presentation-1.pdf` |
| `documents/presentation-2.pdf` |
| `documents/report-1.pdf` |
| `documents/presentation-3.pdf` |
| `documents/1st-prototype-demo.pdf` |
| `documents/2nd-prototype-demo.pdf` |
| `documents/report-2.pdf` |
| `documents/final-cad.pdf` |
| `documents/final-bom.pdf` |
| `documents/engineering-calculation-summary.pdf` |
| `documents/33-build.pdf` |
| `documents/67-build.pdf` |
| `documents/100-build.pdf` |
| `documents/final-testing-plan.pdf` |
| `documents/initial-testing-results.pdf` |
| `documents/final-testing-results.pdf` |
| `documents/final-capstone-report.pdf` |
| `documents/siting-and-design-final-report.pdf` |
| `documents/community-connections-final-report.pdf` |

### documents/ (individual deliverables)
`individual-s1-<person>.pdf` is the first semester, `individual-s2-<person>.pdf` the second.
Second-semester cards read "Second Semester Deliverable / Coming soon." until you give them a title in `js/admin.js` (`INDIVIDUAL_SEMESTERS`, `titles`).
| File |
|---|
| `documents/individual-s1-zachery-johnson.pdf` |
| `documents/individual-s2-zachery-johnson.pdf` |
| `documents/individual-s1-ben-krotonsky.pdf` |
| `documents/individual-s2-ben-krotonsky.pdf` |
| `documents/individual-s1-tyler-loggins.pdf` |
| `documents/individual-s2-tyler-loggins.pdf` |
| `documents/individual-s1-zach-mills.pdf` |
| `documents/individual-s2-zach-mills.pdf` |
| `documents/individual-s1-robert-wanek.pdf` |
| `documents/individual-s2-robert-wanek.pdf` |

### capstone-pdfs/ (Gallery > Capstone)
| File |
|---|
| `capstone-pdfs/autocad-new-croton-reservoir-dam.pdf` |
| `capstone-pdfs/prototype-1-hydropower-workshop.pdf` |
| `capstone-pdfs/prototype-1-fish-passage-workshop.pdf` |

### images/capstone/ (two photos per Capstone item)
| File |
|---|
| `autocad-new-croton-reservoir-dam-1.jpg`, `autocad-new-croton-reservoir-dam-2.jpg` |
| `prototype-1-hydropower-workshop-1.jpg`, `prototype-1-hydropower-workshop-2.jpg` |
| `prototype-1-fish-passage-workshop-1.jpg`, `prototype-1-fish-passage-workshop-2.jpg` |

## Other image paths
- `images/home/hero-team.jpg`
- `images/team/zachery-johnson.jpg`, `ben-krotonsky.jpg`, `tyler-loggins.jpg`, `zach-mills.jpg`, `robert-wanek.jpg`
- `images/gallery/nlr-kickoff.jpeg`, `ponderosa-outreach.jpg`, `asu-career-expo.jpeg` (the Competition post covers)

## Note on the placeholder PDFs
Every file in `documents/` and `capstone-pdfs/` shipped here is a one-page placeholder so every link works. **If you have already uploaded real PDFs to the server, do not upload these folders over them.** Upload only the files that are new to you (`final-cad.pdf`, `final-bom.pdf`, the `individual-*` files and `capstone-pdfs/`).
