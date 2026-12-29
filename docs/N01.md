# N01 — Application foundation

Nexus Lab is a desktop-oriented research workspace with an interactive OpenStreetMap basemap, collapsible and resizable desktop panels, a non-simulating timeline and custom Nexus Glyphs. Other workspaces, data ingestion, actual simulation, incident management and alerts are not implemented. The public website is on the separate `web` branch. Do not commit generated assets, credentials or datasets without checking their licences. The OSM public raster tile service is for modest interactive development use only, with attribution, no prefetch or offline downloads; select a production provider before a public rollout. See https://operations.osmfoundation.org/policies/tiles/.

## Run

- `npm ci` (or `npm install` on first setup)
- `npm run test`
- `npm run build`
- `npm run dev` (http://127.0.0.1:5174/)
- Optional API: `python -m venv .venv`, `.venv\Scripts\python.exe -m pip install -r services/api/requirements.txt`, `.venv\Scripts\python.exe -m uvicorn services.api.main:app --host 127.0.0.1 --port 8001`. The endpoint `/health` is not connected to the Lab UI.
- Python foundation tests: `python -m unittest discover -s tests -p test_*.py`.
