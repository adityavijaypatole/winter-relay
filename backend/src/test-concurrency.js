import crypto from 'node:crypto';

const API = process.env.API_URL || 'http://localhost:5000';

async function getDemoToken(role) {
  const res = await fetch(`${API}/auth/demo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.token) {
    throw new Error(`Failed to get demo ${role} token (${res.status}): ${data.error || 'unknown error'}`);
  }
  return data.token;
}

async function run() {
  // 0. Authenticate demo accounts via POST /auth/demo
  const [donorToken, shelterToken, volunteerToken] = await Promise.all([
    getDemoToken('donor'),
    getDemoToken('shelter'),
    getDemoToken('volunteer'),
  ]);

  // 1. Create a listing with qty 10
  const listingRes = await fetch(`${API}/listings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${donorToken}`,
    },
    body: JSON.stringify({
      itemType: 'jacket',
      title: 'Concurrency Test Jackets',
      quantity: 10,
      area: 'Deccan',
      address: '99 JM Road',
      safetyConfirmed: true,
    }),
  });
  if (!listingRes.ok) {
    throw new Error(`POST /listings failed (${listingRes.status})`);
  }
  const listing = await listingRes.json();

  // 2. Create a matching need with qty 10
  const needRes = await fetch(`${API}/needs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${shelterToken}`,
    },
    body: JSON.stringify({
      shelterName: 'Deccan Winter Shelter',
      itemType: 'jacket',
      quantity: 10,
      area: 'Deccan',
      address: '101 JM Road',
    }),
  });
  if (!needRes.ok) {
    throw new Error(`POST /needs failed (${needRes.status})`);
  }
  const need = await needRes.json();

  console.log(`Firing 50 concurrent claims against 10 available jackets...`);

  // 3. Fire 50 simultaneous claims of qty 1 each as the authenticated demo volunteer
  const requests = Array.from({ length: 50 }, () =>
    fetch(`${API}/claims`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${volunteerToken}`,
      },
      body: JSON.stringify({
        requestId: crypto.randomUUID(),
        listingId: listing.id,
        needId: need.id,
        quantity: 1,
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
    process.exitCode = 1;
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
