async function test() {
  try {
    const res = await fetch('http://67.217.244.165/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: 'John Test',
        email: 'john@example.com',
        message: 'This is a test message'
      })
    });
    const data = await res.json();
    console.log('Status:', res.status, 'Response:', data);
  } catch (e) {
    console.error('Error:', e.message);
  }
}

test();
