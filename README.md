# Kanakupulla website

The page where people download the Kanakupulla Android app, and the home of its APK files under **Releases**. The app's code is in a separate private repo.

- `index.html`, `style.css`, `page.js` (the current release) and the 3D (`motion.js`, with the feature scenes in `scenes.js` and shared helpers in `tools.js`) are the page. `install.js` starts the download and plays the install guide on its phone. With reduced motion or no script, the same content stands still.
- `assets/screens/` holds app screens with sample data, in light and dark. `assets/preview.jpg` (1200 × 630) is the picture shown when the link is shared.
- `assets/logos/` holds the marks of banks, lenders and services, copied from the sources the app uses. They belong to their owners and are shown only to say what the app recognises. No licence review has been done, so remove any that an owner objects to.
- `release.json` holds the current version. The app's release workflow rewrites it, so don't edit it by hand.
- **What’s new** in `index.html` is written by hand for the version in its `data-version`. When a later version is out, the page shows the notes in `release.json` under the download instead, so rewrite the section for it. `build.sh` fills in **Last updated on** from the newest commit.
- Vercel deploys `main`. `build.sh` copies the page and downloads the release named in `release.json`, so the app is served from the site's own address. **Nothing on the site may link to GitHub or name its owner.** `vercel.json` sets the headers.

To see the page on your computer, run `python3 -m http.server` here and open `http://localhost:8000`.

Hanken Grotesk is used under the [SIL Open Font License](assets/HankenGrotesk-OFL.txt).
