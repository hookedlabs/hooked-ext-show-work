# Show your work for hooked

A [hooked](https://github.com/hookedlabs/hooked) extension. Install it from the Store tab of the
Extensions page, or with Install from git and `https://github.com/hookedlabs/hooked-ext-show-work`.

Gives sessions `show_image`, `show_video` and `show_audio`: after visual or audio work, the agent
screenshots, records or plays it back, and the result shows up in the conversation as a media card,
with what changed and a before/after when relevant.

- **Two switches**: the extension brings the tools, and the Show your work setting (on by default)
  offers them to new sessions. Both apply from the next launch or resume.
- The cards stay in the conversation even if you switch the extension off later.

Contributing: see [AGENTS.md](AGENTS.md).

## Develop

```bash
npm ci && npm test                        # the tests (vitest)
HOOKED_CHECKOUT=../hooked npm run check   # loads the extension into a real hooked
```

## Versions

A release is a tag `vX.Y.Z` on `main`, with the same version in `extension.json`.
