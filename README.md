# Beam Picker

![Select a local Save button and copy a brief containing a structural locator and your requested change.](docs/overview.svg)

Click an element on a local development page, describe a change and copy a short brief into the coding agent you choose. No background server, login or browser-wide host permission.

## Load the extension

1. In a Chromium browser, open `chrome://extensions` and enable Developer mode.
2. Choose **Load unpacked** and select the folder containing `manifest.json`.
3. Open a trusted local page on `localhost`, `127.0.0.1` or `[::1]` over HTTP or HTTPS. Click the toolbar icon.
4. Hover to highlight an element and click to select it. Review the locator, write a request and choose **Copy brief**. Press Escape to cancel.

A brief looks like this.

```text
Element: html:nth-child(1) > body:nth-child(2) > main:nth-child(1) > button:nth-child(2)
Change: Keep the Save button visible when the form scrolls.
```

## What leaves the page

The extension copies a structural CSS locator and your text only after a click. The locator uses up to eight elements. It omits the URL, page text, HTML, IDs, class names, field values and cookies. Review it for sensitive custom element names before copying. Clipboard managers may retain the brief. The extension makes no network requests and starts no commands.

This portable edition replaces direct dispatch to a private desktop agent with a manual paste. The locator is a hint. Dynamic lists, frames and shadow roots can make it ambiguous. Use a disposable development page because the site's own pointer handlers can run during selection. Never enter secrets into the overlay. Remove the unpacked extension when finished.

## Verify

Run `node --check picker.js` and `node test.cjs` with Node.js 22+. The tests check allowed origins, permissions and source boundaries. For a browser smoke test use the included [demo page](demo/index.html) served with `python3 -m http.server 8080 --bind 127.0.0.1 --directory demo` from the checkout. Select Save, check the copied brief, cancel a second selection and verify the toolbar shows OFF on an unrelated site.
