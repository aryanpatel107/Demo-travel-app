const fs = require('fs');
const path = require('path');

const p = path.resolve(__dirname, '../mobile/config/index.ts');
let c = fs.readFileSync(p, 'utf8');

if (!c.includes('import ENV from "./env";')) {
    c = 'import ENV from "./env";\r\n' + c;
}

c = c.replace(/const lanUrl =[\s\S]*?process\.env\.EXPO_PUBLIC_APP_API_URL;/, 'const lanUrl = ENV.API_URL;');

fs.writeFileSync(p, c, 'utf8');
console.log('Successfully updated mobile/config/index.ts to use centralized ENV');

