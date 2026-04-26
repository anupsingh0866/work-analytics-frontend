async function test() {
    try {
        const loginRes = await fetch('http://localhost:5173/api/v1/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Origin': 'http://localhost:5173' },
            body: JSON.stringify({ email: 'manager@workanalytics.com', password: 'Manager@1234' })
        });
        const loginData = await loginRes.json();
        console.log('Login Response:', loginData);

        if (loginData.data && loginData.data.tokens) {
            const token = loginData.data.tokens.accessToken;
            const projRes = await fetch('http://localhost:5173/api/v1/projects', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Origin': 'http://localhost:5173',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ name: 'Test Proj', description: 'Desc', status: 'IN_PROGRESS', endDate: '2026-12-31' })
            });
            console.log('Proj Status:', projRes.status);
            const projData = await projRes.text();
            console.log('Proj Response:', projData);
        }
    } catch (e) {
        console.error(e);
    }
}
test();
