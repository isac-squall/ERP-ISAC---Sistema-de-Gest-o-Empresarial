const assert = require('assert');
const { isFiado, normalizarRecebimento } = require('./pagamento');

assert.strictEqual(isFiado('Fiado'), true);
assert.strictEqual(isFiado('Crediario'), true);
assert.strictEqual(isFiado('PIX'), false);

for (const forma of ['Dinheiro', 'Cartão Débito', 'Cartão Crédito', 'PIX']) {
  assert.strictEqual(normalizarRecebimento(forma, 10, 10), 10);
  assert.strictEqual(normalizarRecebimento(forma, 10, 11), 11);
  assert.throws(
    () => normalizarRecebimento(forma, 10, 9),
    /Valor recebido menor que o total/
  );
}

assert.strictEqual(normalizarRecebimento('Dinheiro', 10, null), 10);
assert.strictEqual(normalizarRecebimento('Fiado', 10, 0), 0);
assert.throws(() => normalizarRecebimento('PIX', 10, -1), /Valor recebido invalido/);
assert.throws(() => normalizarRecebimento('Cartão Crédito', 10, NaN), /Valor recebido invalido/);

console.log('Todos os testes de pagamento passaram.');
