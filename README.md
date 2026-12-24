# Kanakupulla website

The page where people download the Kanakupulla Android app, and the home of its APK files under **Releases**. The app's code is in a separate private repo.

- `index.html`, `style.css` and `release.js` are the page. There is no build step.
- `release.json` holds the current version. The app's release workflow rewrites it, so don't edit it by hand.
- Vercel deploys `main`. `vercel.json` sets the headers.

To see the page on your computer, run `python3 -m http.server` here and open `http://localhost:8000`.

Hanken Grotesk is used under the [SIL Open Font License](assets/HankenGrotesk-OFL.txt).
