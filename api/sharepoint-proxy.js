// api/sharepoint-proxy.js
export default async function handler(req, res) {
  const sharepointUrl = decodeURIComponent(req.query.url);

  // Only allow GET requests
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  // Basic validation
  if (!sharepointUrl || !sharepointUrl.startsWith('https://')) {
    res.status(400).json({ error: 'Invalid SharePoint URL' });
    return;
  }

  try {
    const response = await fetch(sharepointUrl, {
      headers: {
        // You may need to add authentication headers here if the file is not public
      }
    });

    if (!response.ok) {
      res.status(response.status).json({ error: 'Failed to fetch SharePoint file' });
      return;
    }

    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Pipe the file content
    const buffer = await response.arrayBuffer();
    res.setHeader('Content-Type', response.headers.get('content-type') || 'application/octet-stream');
    res.send(Buffer.from(buffer));
  } catch (err) {
    res.status(500).json({ error: 'Proxy error', details: err.message });
  }
}
