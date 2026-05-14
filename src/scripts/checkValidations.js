import assert from 'node:assert/strict';
import {
    isValidEmail,
    isValidObjectId,
    isValidUrl,
    isValidHourFormat,
    toPositiveInt,
    toNonNegativeNumber,
    parseDateSafe
} from '../utils/validation.js';

const checks = [];

const runCheck = (name, fn) => {
    try {
        fn();
        checks.push({ name, ok: true });
    } catch (error) {
        checks.push({ name, ok: false, message: error.message });
    }
};

runCheck('email valido', () => assert.equal(isValidEmail('angel@gmail.com'), true));
runCheck('email invalido', () => assert.equal(isValidEmail('angel@@gmail'), false));
runCheck('objectId valido', () => assert.equal(isValidObjectId('665f6cf8b2a6c58c9a53d101'), true));
runCheck('objectId invalido', () => assert.equal(isValidObjectId('1234'), false));
runCheck('url valida', () => assert.equal(isValidUrl('https://youtube.com/watch?v=abc12345678'), true));
runCheck('url invalida', () => assert.equal(isValidUrl('http://'), false));
runCheck('hora valida', () => assert.equal(isValidHourFormat('21:30'), true));
runCheck('hora invalida', () => assert.equal(isValidHourFormat('25:99'), false));
runCheck('entero positivo', () => assert.equal(toPositiveInt('8'), 8));
runCheck('entero no valido', () => assert.equal(toPositiveInt('0'), null));
runCheck('numero no negativo', () => assert.equal(toNonNegativeNumber('12.5'), 12.5));
runCheck('numero negativo invalido', () => assert.equal(toNonNegativeNumber('-1'), null));
runCheck('fecha valida', () => assert.notEqual(parseDateSafe('2026-10-10'), null));
runCheck('fecha invalida', () => assert.equal(parseDateSafe('no-es-fecha'), null));

const failed = checks.filter((check) => !check.ok);
const passed = checks.filter((check) => check.ok);

console.log(`Validaciones comprobadas: ${checks.length}`);
console.log(`Correctas: ${passed.length}`);
console.log(`Fallidas: ${failed.length}`);

if (failed.length > 0) {
    for (const fail of failed) {
        console.log(`- ${fail.name}: ${fail.message}`);
    }
    process.exitCode = 1;
} else {
    console.log('Todas las comprobaciones pasaron correctamente');
}
