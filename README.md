# Verduranta · website

Landing page for **Verduranta Agri Products LLP**, a hydroponic farm.
Plain HTML, CSS and JS. No build step: open `index.html` or upload the folder to any host.

## Sources
- **Content and brand colours:** taken from *Verduranta Website.pdf* (owner's brief).
- **Logo:** `assets/img/logo.svg` (supplied). `logo-light.svg` is the same file with the wordmark switched to cream for dark backgrounds.
- **Product photos:** cropped from the PDF (`assets/img/{lettuce,tomato,kale,basil,spinach}.jpg`, `hero-spinach.webp`). To replace one, keep the same file name.
- **Ferns, leaves, drops, tomatoes, roots and bubbles:** drawn in code (`assets/js/main.js`), no stock images.
- **Layout ideas:** glass cards from the UI reference image; pinned scroll story with giant background words and floating ingredients from the scroll reference video.

## Colours
| Name | Hex | Use |
|---|---|---|
| Forest | `#002D04` | main dark background |
| Leaf | `#004310` | cards, contact section |
| Cream | `#FCFDD1` | headings on dark, light sections |
| Lime | `#E7EFB4` | benefits section |
| Orange | `#FD9800` | buttons, accents |
| Tomato | `#EE4423` | cherry tomato scene |
| Sprout | `#9BCA3B` | basil scene, highlights |

Fonts: Fraunces (headings) and DM Sans (body), self-hosted in `assets/fonts`.

## Still to add (left out of the page until confirmed)
- City name (shown as "India" for now)
- Founder name for the quote
- Farm address, phone, email, Instagram
- Catalogue PDF (the button currently goes to the enquiry form)
- Enquiry form sending (front-end only for now)

## Libraries
GSAP + ScrollTrigger and Lenis, copied into `assets/js/vendor/`.
