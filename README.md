# Gowrishankar N. — Academic Research Portfolio

A clean, responsive, print-friendly academic website designed for professors and international research internship hosts to review Gowrishankar N.'s profile, doctoral research focus, M.Sc. project, conferences, and faculty references quickly.

## Files
- `index.html` — Full page content and semantic structure
- `styles.css` — Academic editorial styling, responsive layout, and print stylesheet
- `script.js` — Interactive research tabs, conference filters, copy-to-clipboard, mobile menu, and email composer

## Preview Locally
Double-click `index.html` to open it directly in any web browser — no build step or installation required.

## Customize Easily
1. **Add Your Profile Photo**
   - Create an `assets/` folder inside `portfolio-website/`.
   - Save your portrait as `assets/profile.jpg`.
   - Open `index.html`, find `avatar-monogram`, and replace that `<div>` with:
     ```html
     <img src="assets/profile.jpg" alt="Portrait of Gowrishankar N." class="avatar-photo" />
     ```
2. **Add a Downloadable CV PDF (Optional)**
   - Save your latest CV as `assets/Gowrishankar_N_CV.pdf`.
   - Add a button inside `.hero-actions` in `index.html`:
     ```html
     <a href="assets/Gowrishankar_N_CV.pdf" class="btn btn-secondary" download>Download CV (PDF)</a>
     ```
3. **Update Future Publications**
   - Once papers or preprints are published, add a `#publications` section right above `#conferences`.

## Publish Online for Free (Share a Link with Professors)
- **Netlify Drop (Fastest):** Drag and drop the `portfolio-website` folder onto https://app.netlify.com/drop to get a live HTTPS URL in seconds.
- **GitHub Pages:** Upload these files to a public GitHub repository named `<yourusername>.github.io` and enable **Settings → Pages → Deploy from branch (`main`)**.
