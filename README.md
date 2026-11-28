# Irene Busah — Portfolio

Personal portfolio of **Irene Busah**, Backend & AI/ML Engineer.

**Live site:** [irene-busah.github.io/portfolio](https://irene-busah.github.io/portfolio/)

A single static page: no build step and no framework.

## Structure

```
portfolio/
├── index.html      # All content: experience, projects, skills, education, contact
├── css/styles.css  # Light/dark theme tokens and layout
├── js/main.js      # Theme toggle, mobile menu, active nav link, contact form (EmailJS)
└── resume.pdf      # Linked from the hero "Resume" button
```

## Updating content

Everything lives in `index.html`:

- **Experience**: add an `<li class="role">` to the `.timeline` list (newest first).
- **Projects**: add an `<article class="project">` to `.project-grid`. Smaller items go in `.more-list`.
- **Resume**: replace `resume.pdf` in the repo root.

## Theme

The site follows the visitor's system light/dark setting. The header toggle overrides it, and the choice is stored in `localStorage`. All colours are CSS variables at the top of `css/styles.css`.

## Local development

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

## Contact form

The form sends through [EmailJS](https://www.emailjs.com/). The service, template and public key are set at the bottom of `js/main.js`.

## Deployment

The site is served by GitHub Pages from the `main` branch root.
