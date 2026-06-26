const bcrypt = require('bcryptjs');
const fs = require('fs');
const readline = require('readline');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

// Load existing users from login.js
let users = {};
try {
  const src = fs.readFileSync('pages/api/login.js', 'utf8');
  const match = src.match(/const USERS = ({[\s\S]*?});/);
  if (match) {
    users = eval('(' + match[1] + ')');
    console.log('✓ Usuarios existentes:', Object.keys(users).join(', '));
  }
} catch {
  console.log('⚠ No se encontraron usuarios previos');
}

function ask() {
  rl.question('\n¿Nombre de usuario? (vacío para terminar): ', name => {
    if (!name) {
      const block = 'const USERS = ' + JSON.stringify(users, null, 2) + ';';
      console.log('\n=== PEGA ESTO EN pages/api/login.js ===\n');
      console.log(block);
      console.log('\n=======================================\n');
      rl.close();
      return;
    }
    rl.question('¿Contraseña?: ', pwd => {
      rl.question('¿Rol? (admin/player): ', role => {
        const hash = bcrypt.hashSync(pwd, 10);
        users[name] = { username: name, passwordHash: hash, role: role || 'player' };
        console.log(`✓ ${name} (${role || 'player'}) añadido`);
        ask();
      });
    });
  });
}

console.log('=== GENERADOR DE USUARIOS CPR:WEB ===');
ask();
