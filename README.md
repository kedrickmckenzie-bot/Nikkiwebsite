# Organized Solutions website

The website for Organized Solutions, Nikki's organizing business in Knoxville, Tennessee.

Everything the website needs is in the `public` folder. There is nothing to install or build.

## Put it on Render

1. In Render, click **New**, then **Static Site**.
2. Pick this repository.
3. Branch: `main`
4. Build Command: leave it empty.
5. Publish Directory: `public`
6. Click the button to create the site.

## Before real customers see it

- [ ] Nikki has read every page and says it is right.
- [ ] Customers said yes to showing photos of their homes.
- [ ] The form service address is pasted into `public/js/config.js`, and a test lead reached Nikki.
- [ ] The line `<meta name="robots" content="noindex">` is taken out of every page except `404.html`, so Google can list the site.
- [ ] Nikki's photo and three real reviews are added.
- [ ] The web address (domain) is connected in Render.

## How the forms work

`public/js/config.js` has one setting, `FORM_URL`. When it is filled in, each lead is sent to that form service. When it is empty, or if sending fails, the form opens the visitor's own text or email app with everything already filled in.
