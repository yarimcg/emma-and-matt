# Emma and Matt RSVP page

A static RSVP page hosted on GitHub Pages. Replies go to a private Google Sheet through a Google Apps Script web app.

- The web app address is the first line of `app.js`. After any change to `app.js`, raise the `?v=` number in `index.html` so browsers fetch the new copy.
- No guest names, phone numbers or invitation codes belong in this repo.
- To use a custom domain later: Settings > Pages > Custom domain, add the DNS record, then change "Link address" on the Sheet's Summary tab.
