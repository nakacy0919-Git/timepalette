# World Journey route audit (2026-12-01)

Virtual educational itineraries, not road/rail/flight schedules. All 197 catalog country/region codes and 603 named locations are preserved exactly once in each complete forward route. Direction is a departure preference; east/west use shortest wrapped longitude delta, north/south latitude delta. If no eligible departure exists, retain a valid circuit and show the limitation in setup. Actual goal overshoot remains intentionally reversible.

The metric excludes lap closing and goal overshoot. Sharp turn: both legs longer than 50 km and triangle excess divided by twice the shorter leg >0.85. Total distance is great-circle city-center distance; not travel time or real transit distance. Small islands and geographically dispersed country locations can require detours.

Prior route: 599 locations, 230810 km, triangle excess 51939 km, 12 sharp turns. Current routes: 603 locations (added Russian Far East and coastal/border China gateways).

| Heading | Distance km | Triangle excess km | Sharp turns |
|---|---:|---:|---:|
| west | 222769 | 46190 | 0 |
| east | 230756 | 42349 | 1 |
| north | 228818 | 46308 | 0 |
| south | 234593 | 43327 | 1 |

Remaining flagged turns (not claimed eliminated):
- west: none under defined threshold
- east: アブジャ → カノ → バメンダ
- north: none under defined threshold
- south: ケープタウン → プレトリア → ヨハネスブルク

500 deterministic selection/direction scenarios: country/stop uniqueness, finite coordinates, contiguous country blocks and stable route after reversing selection order; 399 feasible directional departures verified. Pure JavaScript routing and race regression checks: 12 passed. Browser and multi-device checks still required.
