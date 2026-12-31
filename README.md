# Axis vs Allies

A 3D World War II real-time strategy game that runs in the browser. Pick one of six nations and a general, build headquarters, chain supply depots, and fight on historic battlefields, on beaches, at sea or across a whole world war. Designed by Tyler Fox, built with Claude.

## Play

The game is plain web files, so there is nothing to build. It has to be served by a web server; opening `index.html` by double click won't load the pictures.

- On this computer: run `python -m http.server 8000` in this folder, then open http://localhost:8000
- Online: https://tfox3578.github.io/axis-vs-allies/

Chrome or Edge can then install it as an app from the address bar.

## Windows program (plays offline)

Download it from the [Releases page](https://github.com/tfox3578/axis-vs-allies/releases). It is this same folder wrapped with Electron, see `desktop/`. To build a new one, raise the version in `desktop/package.json` and push: GitHub builds it and puts it on the Releases page.

## Saved games

The latest battle and war save themselves. Under **Saved Games** you can keep as many as you like by name, and download a save as a file to open it on another computer.

## What is where

| Files | What they do |
|---|---|
| `data.js` | nations, regiments, buildings, research, special operations |
| `sim.js`, `drive.js` | the rules of battle and movement |
| `ai.js`, `aipace.js` | the computer opponent |
| `maps.js`, `mapdata*.js`, `mapart*.js`, `maprules2.js` | battle maps |
| `landing*.js` | beach landings |
| `sea*.js`, `naval*.js`, `ship*.js` | battles at sea |
| `world*.js` | the World War map |
| `ui.js`, `battlebar.js`, `touch.js`, `style.css` | the screen, buttons and menus |
| `land/`, `m2b/`, `veh/` | models and ground made in Blender (packed, see `tools/blender/pack.py`) |
| `tools/` | the Blender scripts |

This is a fan project inspired by the 2004 game Axis & Allies and isn't connected to its makers.
