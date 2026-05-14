const BASE_URL = process.env.API_TEST_BASE_URL || 'http://localhost:3000/api';

const randomTag = Date.now().toString(36);
const testUser = {
    name: `Usuario Test ${randomTag}`,
    email: `test_${randomTag}@eventify.local`,
    password: 'test1234'
};

const results = [];

const pushResult = (name, ok, detail) => {
    results.push({ name, ok, detail });
};

const request = async (path, options = {}) => {
    const response = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        }
    });

    let body = null;
    try {
        body = await response.json();
    } catch (_error) {
        body = null;
    }

    return { status: response.status, body };
};

const expectStatus = (name, actual, expected) => {
    const ok = actual === expected;
    pushResult(name, ok, `esperado=${expected}, recibido=${actual}`);
};

const run = async () => {
    try {
        const health = await request('/events');
        if ([500, 502, 503].includes(health.status)) {
            throw new Error('El backend no responde correctamente. Arranca el servidor antes de correr este script.');
        }

        const regInvalid = await request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name: 'A', email: 'correo-mal', password: '123' })
        });
        expectStatus('register invalido', regInvalid.status, 400);

        const regValid = await request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(testUser)
        });
        expectStatus('register valido', regValid.status, 201);

        const loginInvalid = await request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email: testUser.email, password: 'incorrecta' })
        });
        expectStatus('login invalido', loginInvalid.status, 400);

        const loginValid = await request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email: testUser.email, password: testUser.password })
        });
        expectStatus('login valido', loginValid.status, 200);

        const token = loginValid.body?.token;
        if (!token) {
            pushResult('token login', false, 'No se recibio token en login valido');
        } else {
            pushResult('token login', true, 'Token recibido');
        }

        const profileNoToken = await request('/auth/profile');
        expectStatus('profile sin token', profileNoToken.status, 401);

        if (token) {
            const profileWithToken = await request('/auth/profile', {
                headers: { Authorization: `Bearer ${token}` }
            });
            expectStatus('profile con token', profileWithToken.status, 200);

            const updateProfileInvalid = await request('/auth/profile', {
                method: 'PUT',
                headers: { Authorization: `Bearer ${token}` },
                body: JSON.stringify({ name: '', email: 'mal-email' })
            });
            expectStatus('update profile invalido', updateProfileInvalid.status, 400);

            const updateProfileValid = await request('/auth/profile', {
                method: 'PUT',
                headers: { Authorization: `Bearer ${token}` },
                body: JSON.stringify({ name: testUser.name, email: testUser.email })
            });
            expectStatus('update profile valido', updateProfileValid.status, 200);

            const invalidEventId = '1234';
            const favoriteInvalidId = await request(`/auth/favorites/${invalidEventId}`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` }
            });
            expectStatus('favorite id invalido', favoriteInvalidId.status, 400);
        }

        const eventInvalidArtist = await request('/events?artistId=1234');
        expectStatus('filtro eventos artistId invalido', eventInvalidArtist.status, 400);

        const eventInvalidDate = await request('/events?dateFrom=fecha-no-valida');
        expectStatus('filtro eventos dateFrom invalido', eventInvalidDate.status, 400);

        const buyWithoutToken = await request('/tickets/buy', {
            method: 'POST',
            body: JSON.stringify({ eventId: '665f6cf8b2a6c58c9a53d101', quantity: 1 })
        });
        expectStatus('buy ticket sin token', buyWithoutToken.status, 401);
    } catch (error) {
        pushResult('ejecucion script', false, error.message);
    }

    const passed = results.filter((item) => item.ok);
    const failed = results.filter((item) => !item.ok);

    console.log(`Base URL: ${BASE_URL}`);
    console.log(`Total checks: ${results.length}`);
    console.log(`Correctos: ${passed.length}`);
    console.log(`Fallidos: ${failed.length}`);

    for (const item of results) {
        const label = item.ok ? 'OK' : 'FAIL';
        console.log(`[${label}] ${item.name} -> ${item.detail}`);
    }

    if (failed.length > 0) {
        process.exitCode = 1;
    }
};

run();
