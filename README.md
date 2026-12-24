# Nido site

The download page for [Nido](https://github.com/lbruster/nido). Plain HTML, no build step. Cloudflare publishes the `public` folder on every push to `main`.

| File | What it is |
|---|---|
| `public/index.html` | The page |
| `public/legal.html` | Privacy and terms |
| `public/downloads/` | The apps people download |
| `public/release.js` | Version and checksum shown on the page. `update.mjs` writes it |

## Publish a new version of the app

Needs [Node.js](https://nodejs.org). Give the version number and the file, then push:

    node update.mjs 0.2.0 ../nido/nido.exe
    git add .
    git commit -m "Nido 0.2.0"
    git push

For the Mac, use `Nido-Mac-Intel.zip` as the file. The Mac button turns on by itself once that file is there. Update both files for each version, because the page shows one version number.

## Cloudflare settings

- Production branch: `main`
- Build command: empty
- Build output directory: `public`

## When Nido is ready for everyone

Remove the `noindex` line from `public/index.html` so that search engines can list the page.
