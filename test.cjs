const { Go } = require('./dist/index.cjs');

const game = new Go(9);
console.log('--- CommonJS Test ---');
console.log(game.ascii());