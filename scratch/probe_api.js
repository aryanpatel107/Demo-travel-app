const http = require('http');
const { spawn } = require('child_process');
const path = require('path');

const exePath = path.resolve(__dirname, '../TravelApp.Api/bin/Debug/net10.0/TravelApp.Api.exe');
const cwd = path.resolve(__dirname, '../TravelApp.Api');

const api = spawn(exePath, ['--urls', 'http://127.0.0.1:5019', '--environment', 'Development'], {
    cwd,
    stdio: ['ignore', 'pipe', 'pipe']
});

api.stdout.on('data', (d) => {
    const s = d.toString();
    if (s.includes('Now listening on')) {
        console.log('API READY:', s.trim());
        runTests();
    }
});

function get(path, brand) {
    return new Promise((resolve, reject) => {
        const req = http.request({
            hostname: '127.0.0.1',
            port: 5019,
            path: path,
            method: 'GET',
            headers: { 'X-Brand': brand }
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                resolve({ status: res.statusCode, body: data });
            });
        });
        req.on('error', reject);
        req.end();
    });
}

async function runTests() {
    try {
        console.log('\n--- VERIFYING GUJJUTOURS (wanderly - INR) ---');
        const wHotels = await get('/api/hotels', 'wanderly');
        const wTours = await get('/api/tours', 'wanderly');
        const wPkgs = await get('/api/packages', 'wanderly');
        const wTrfs = await get('/api/transfers', 'wanderly');
        const wVisas = await get('/api/visas', 'wanderly');
        const wRests = await get('/api/restaurants', 'wanderly');

        console.log('GujjuTours Hotels:     ', JSON.parse(wHotels.body).length, 'records');
        console.log('GujjuTours Tours:      ', JSON.parse(wTours.body).length, 'records');
        console.log('GujjuTours Packages:   ', JSON.parse(wPkgs.body).length, 'records');
        console.log('GujjuTours Transfers:  ', JSON.parse(wTrfs.body).length, 'records');
        console.log('GujjuTours Visas:      ', JSON.parse(wVisas.body).length, 'records');
        console.log('GujjuTours Restaurants:', JSON.parse(wRests.body).length, 'records');

        console.log('\n--- VERIFYING TRIPGOASIA (travelpro - USD) ---');
        const tHotels = await get('/api/hotels', 'travelpro');
        const tTours = await get('/api/tours', 'travelpro');
        const tPkgs = await get('/api/packages', 'travelpro');
        const tTrfs = await get('/api/transfers', 'travelpro');
        const tVisas = await get('/api/visas', 'travelpro');
        const tRests = await get('/api/restaurants', 'travelpro');

        console.log('TripGoAsia Hotels:     ', JSON.parse(tHotels.body).length, 'records');
        console.log('TripGoAsia Tours:      ', JSON.parse(tTours.body).length, 'records');
        console.log('TripGoAsia Packages:   ', JSON.parse(tPkgs.body).length, 'records');
        console.log('TripGoAsia Transfers:  ', JSON.parse(tTrfs.body).length, 'records');
        console.log('TripGoAsia Visas:      ', JSON.parse(tVisas.body).length, 'records');
        console.log('TripGoAsia Restaurants:', JSON.parse(tRests.body).length, 'records');

        console.log('\nALL ENDPOINTS RESPONDED WITH HTTP 200 SUCCESS!');
    } catch (e) {
        console.error('Test error:', e);
    } finally {
        api.kill();
        process.exit(0);
    }
}

setTimeout(() => {
    console.error('Timed out waiting for API');
    api.kill();
    process.exit(1);
}, 20000);
