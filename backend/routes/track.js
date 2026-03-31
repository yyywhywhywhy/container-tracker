import { Router } from 'express';

const router = Router();

// GET /api/track/:containerNumber
// Proxies to ShipsGo API and returns ETD, ETA, carrier, status
router.get('/:containerNumber', async (req, res) => {
  const apiKey = process.env.SHIPSGO_API_KEY;

  if (!apiKey) {
    return res.status(503).json({
      data: null,
      error: 'SHIPSGO_API_KEY is not configured. Add it to backend/.env to enable auto-tracking.',
      message: null,
    });
  }

  const { containerNumber } = req.params;

  try {
    const url = `https://shipsgo.com/api/v1.1/ContainerService/GetContainerInfo` +
      `?authCode=${encodeURIComponent(apiKey)}&containerNo=${encodeURIComponent(containerNumber)}`;

    const response = await fetch(url);
    const json = await response.json();

    if (!response.ok || json.status === 'error') {
      return res.status(404).json({
        data: null,
        error: json.message ?? 'Container not found on ShipsGo.',
        message: null,
      });
    }

    // Normalize ShipsGo response into our field names
    const data = {
      carrier:          json.shippingLine ?? null,
      origin_port:      json.pol ?? null,        // port of loading
      destination_port: json.pod ?? null,        // port of discharge
      etd:              json.etd ? json.etd.split('T')[0] : null,
      eta:              json.eta ? json.eta.split('T')[0] : null,
      atd:              json.atd ? json.atd.split('T')[0] : null,
      ata:              json.ata ? json.ata.split('T')[0] : null,
      status:           mapStatus(json.containerStatus),
    };

    res.json({ data, error: null, message: 'Tracking data fetched successfully' });
  } catch (err) {
    console.error('ShipsGo fetch error:', err);
    res.status(500).json({ data: null, error: 'Failed to reach tracking service.', message: null });
  }
});

function mapStatus(raw) {
  if (!raw) return null;
  const s = raw.toLowerCase();
  if (s.includes('delivered') || s.includes('arrived'))  return 'Delivered';
  if (s.includes('port') || s.includes('terminal'))      return 'At Port';
  if (s.includes('transit') || s.includes('vessel'))     return 'In Transit';
  if (s.includes('delay'))                               return 'Delayed';
  if (s.includes('book'))                                return 'Booked';
  return null;
}

export default router;
