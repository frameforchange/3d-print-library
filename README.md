# 3D print library

Eight peg board and camera parts you can resize in the browser, lay out on a Bambu Lab A1 plate and download as a 3MF. This is a test version. None of the parts has been printed or strength tested yet.

- `index.html` is the whole site in one file. It needs no server or account.
- `src/parts.js` holds the shapes, `src/plate.js` the plate, `src/edit.js` the 3D view with its drag points, `src/app.js` the rest of the page.
- After changing anything in `src`, run `python3 build.py` to rebuild `index.html`.

Shapes are built with [Manifold](https://github.com/elalish/manifold), Apache 2.0. Its licence is in `src/manifold/LICENSE`.
