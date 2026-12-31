# N03B.2 Satellite imagery

Geography and Simulation map modes: Street, Terrain and Satellite. Extract a finished study polygon, then choose Surface / Satellite imagery. The texture is a north-up Web Mercator mosaic aligned to the existing local mesh using geographic UV coordinates. It does not change elevations, geometry, vertical scaling or elevation/OBJ exports. Imagery loads on demand, with a 24-tile/2048px maximum mosaic budget, bounded concurrency, cancellation and retry. No imagery is persisted or included in exports. If the service fails, elevation colouring remains with explicit status.

Source: Sentinel-2 cloudless 2016 by EOX IT Services GmbH (contains modified Copernicus Sentinel data 2016), https://cloudless.eox.at/. Historical visual mosaic, nominal 10m source imagery, not live fire observations or a calibrated fuel dataset. The 2016 dataset is CC BY 4.0; public service is for research/noncommercial use, no SLA; confirm service access/licensing before commercial deployment.

Local acceptance: select Satellite in the map, draw and finish a polygon, extract 3D, select Satellite imagery, verify recognizable landmarks align in top view, switch back to Elevation colours and check elevations are unchanged. Verify failures remain explicit.
