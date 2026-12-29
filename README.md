# Static preview selection and retry

[Base](https://github.com/tscircuit/runframe/commit/27cc6027792a6c1806e549b44b26ac700ca6e152) · [Proposed change](https://github.com/ZiJW/runframe/commit/c2a747563c1269c0c3c43ea3452190491578f1e9) · [Browser observations](evidence/results.json)

The picker shows the power module. The controller request finishes later. Look for the controller's R4 in the first screenshot and the selected board's C4 in the second.

| Base | Patched |
| --- | --- |
| ![Late controller request](evidence/before-race.png) | ![Selected power module](evidence/after-race.png) |
| ![Retry on the original viewer](evidence/before-retry.png) | ![Retry on the updated viewer](evidence/after-retry.png) |

## Reproduce

Start in a fresh directory containing the evidence folder. The test uses the two checked-in gallery boards, the actual gallery, file picker and BOM table. The entrypoint bundles the viewer, supplies its normal entrypoint helper and registers the BOM module locally. Playwright intercepts every request, delays the controller response for the race, simulates one HTTP 503 for the retry case, and blocks non-loopback addresses. This isolates loading and selection from unrelated network dependencies. A server-only renderer is stubbed and throws if called. This test does not exercise that renderer or a production deployment.

~~~sh
git clone https://github.com/tscircuit/runframe.git baseline
git -C baseline switch --detach 27cc6027792a6c1806e549b44b26ac700ca6e152
git clone https://github.com/ZiJW/runframe.git runframe
git -C runframe switch --detach c2a747563c1269c0c3c43ea3452190491578f1e9
(cd runframe && bun install --ignore-scripts --no-save)
ln -s ../runframe/node_modules baseline/node_modules
ln -s ../runframe/node_modules evidence/node_modules
mkdir -p captures tools
npm install --prefix tools --ignore-scripts --no-save playwright@1.58.2
tools/node_modules/.bin/playwright install chromium --only-shell
(cd baseline && node ../evidence/build-screen.mjs before)
(cd runframe && node ../evidence/build-screen.mjs after)
(cd runframe && node ../evidence/browser.mjs)
node evidence/compare.mjs
~~~

The browser assertions check the selected path, callbacks, request counts and actual parts shown. The image checks compare the in-flight and completed views within one run. Browser fonts and tip text can vary across machines. The local run used Bun 1.4.2, Node 22.4.1, esbuild 0.27.7 and Chromium 145.0.7632.6. The repository did not have a committed lockfile at this revision. OpenAI Codex assisted with this local reproduction.
