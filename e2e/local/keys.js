const crypto = require('crypto');
const secret = 'super-secret-jwt-token-with-at-least-32-characters-long';
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const sign = (p) => { const h = b64({ alg: 'HS256', typ: 'JWT' }); const b = b64(p); return `${h}.${b}.` + crypto.createHmac('sha256', secret).update(`${h}.${b}`).digest('base64url'); };
const exp = Math.floor(Date.now() / 1000) + 10 * 365 * 24 * 3600;
console.log('ANON=' + sign({ iss: 'supabase', role: 'anon', exp }));
console.log('SERVICE=' + sign({ iss: 'supabase', role: 'service_role', exp }));
