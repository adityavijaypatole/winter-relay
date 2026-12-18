import crypto from 'node:crypto';

const API = 'http://localhost:5000';

async function run() {
  // 1. Create a listing with qty 10
  const listingRes = await fetch(`${API}/listings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      itemType: 'jacket',
      title: 'Concurrency Test Jackets',
      quantity: 10,
      area: 'Deccan',
      address: '99 JM Road',
      safetyConfirmed: true,
    }),
  });
  const listing = await listingRes.json();

  // 2. Create a matching need with qty 10
  const needRes = await fetch(`${API}/needs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      shelterName: 'Deccan Winter Shelter',
      itemType: 'jacket',
      quantity: 10,
      area: 'Deccan',
      address: '101 JM Road',
    }),
  });
  const need = await needRes.json();

  console.log(`Firing 50 concurrent claims against 10 available jackets...`);

  // 3. Fire 50 simultaneous claims of qty 1 each
  const requests = Array.from({ length: 50 }, (_, i) =>
    fetch(`${API}/claims`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requestId: crypto.randomUUID(),
        listingId: listing.id,
        needId: need.id,
        quantity: 1,
        volunteerId: `volunteer-${i + 1}`,
      }),
    }).then((r) => r.status)
  );

  const statuses = await Promise.all(requests);
  const summary = statuses.reduce((acc, code) => {
    acc[code] = (acc[code] || 0) + 1;
    return acc;
  }, {});

  console.log('HTTP Status Summary:', summary);
  if (summary[201] === 10 && summary[409] === 40) {
    console.log('PASS: Zero over-claiming under 50x concurrency!');
  } else {
    console.log('FAIL: Unexpected distribution.');
  }
}

run();
