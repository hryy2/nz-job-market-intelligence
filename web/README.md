# NZ Job Market Intelligence — frontend

Static React site (Vite). No server, no API keys: its only input is the JSON
that `etl/build_data.py` writes to `build/data/` at the repo root. See the
repo's `CLAUDE.md` for the data contract the pages follow.

## Run locally

From the repo root, build the data first (it is gitignored, so a fresh clone
has none):

```
python3 -I etl/build_data.py
```

Then:

```
cd web
npm install
npm run dev        # http://localhost:3000, serves ../build/data at /data/
npm run build      # dist/, with build/data copied into dist/data/
npm run lint       # type-check
```
