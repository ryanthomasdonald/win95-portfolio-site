Quake for this site: the raspberry-quake engine (id Software's WinQuake,
software renderer, GPL) built for the browser with Emscripten. Source code:
https://github.com/ryanthomasdonald/raspberry-quake ("web/package.sh").

  rquake.mjs, rquake.wasm  the engine (GPL-2.0)
  id1/*.pak                the game, unpacked from your own Quake CD image
                           (copyrighted by id Software: not for a public
                           repository)
  disc/                    the CD image itself: its music is streamed from
                           it (HTTP Range requests), as the Pi plays it
  manifest.json            the package: version, files, sizes, checksums,
                           the CD's audio tracks

Built by the raspberry-quake repository; copied here as it is.
