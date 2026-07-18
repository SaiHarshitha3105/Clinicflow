async function test() {
  try {
    const res = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test',
        email: 'test' + Date.now() + '@test.com',
        password: 'password123',
        role: 'DOCTOR'
      })
    });
    const text = await res.text();
    console.log(res.status, text.substring(0, 500));
  } catch (err) {
    console.log("Fetch error:", err);
  }
}
test();
