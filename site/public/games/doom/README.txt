DOOM for this site: the raspberry-doom engine (id Software's linuxdoom-1.10,
GPL) built for the browser with Emscripten. Source code:
https://github.com/ryanthomasdonald/raspberry-doom (branch web-v1.0.0-mvp;
"make VIDEO=web" in DOOM/linuxdoom-1.10, see web/build-fluidsynth.sh).

  rdoom.mjs, rdoom.wasm  the engine (GPL-2.0), with FluidSynth 2.5.7 linked
                         in (LGPL-2.1: LICENSE.fluidsynth; its source and
                         build script are in the repository above)
  doom1.wad              DOOM shareware v1.9 (id Software), freely
                         distributable unmodified
  TimGM6mb.sf2           the music's soundfont (GPL-2.0: COPYING.TimGM6mb)
  manifest.json          the package: version, files, sizes, checksums

Built by the raspberry-doom repository; copied here as it is.
