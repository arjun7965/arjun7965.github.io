const fs = require('node:fs');
const path = require('node:path');
const { HTMLHint } = require('htmlhint');

const configPath = path.join(__dirname, '..', '.htmlhintrc');
const rules = JSON.parse(fs.readFileSync(configPath, 'utf8'));

for (const file of process.argv.slice(2)) {
    const messages = HTMLHint.verify(fs.readFileSync(file, 'utf8'), rules);
    for (const { line, col, message, rule } of messages) {
        console.error(`${file}:${line}:${col} ${message} (${rule.id})`);
    }
    if (messages.length > 0) process.exitCode = 1;
}
