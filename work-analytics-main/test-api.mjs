import axios from 'axios';
async function run() {
    try {
        const login = await axios.post('https://workanalytics-backendnew-1.onrender.com/workanalytics/api/v1/auth/login', {
            email: 'manager@workanalytics.com', password: 'Manager@1234'
        });
        const token = login.data.data.tokens.accessToken;
        console.log('Login success');
        const proj = await axios.post('https://workanalytics-backendnew-1.onrender.com/workanalytics/api/v1/projects', {
            name: 'Testing', description: 'Desc', status: 'IN_PROGRESS', endDate: '2026-12-31'
        }, { headers: { Authorization: `Bearer ${token}` } });
        console.log(proj.data);
    } catch (e) {
        if (e.response) {
            console.error('ERROR STATUS:', e.response.status);
            console.error('ERROR RESPONSE:', JSON.stringify(e.response.data, null, 2));
        } else {
            console.error(e.message);
        }
    }
}
run();
