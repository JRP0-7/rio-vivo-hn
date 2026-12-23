insert into reports (created_at, river, lat, lng, trash_type, severity, summary, demo)
select
  now() - (random() * interval '55 days'),
  'Río Pelo',
  zone.lat + (random() - 0.5) * 0.0006,
  zone.lng + (random() - 0.5) * 0.0006,
  (array['plastico','organico','escombros','aguas_residuales','llantas','mixto'])[1 + floor(random() * 6)::int],
  greatest(1, least(5, zone.severity + floor(random() * 3)::int - 1)),
  'Dato de ejemplo, no es un reporte real.',
  true
from (values (15.4005, -87.8065, 4), (15.3968, -87.7990, 3), (15.4042, -87.8132, 2), (15.3921, -87.7930, 5)) as zone(lat, lng, severity),
  generate_series(1, 12);
