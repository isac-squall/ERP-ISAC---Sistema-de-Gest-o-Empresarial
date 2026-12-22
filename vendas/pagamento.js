function isFiado(forma) {
  const f = String(forma || '').toLowerCase();
  return f.includes('fiado') || f.includes('credi');
}

function normalizarRecebimento(forma, total, valorRecebido) {
  if (isFiado(forma)) return 0;

  const totalNum = Number(total);
  if (!Number.isFinite(totalNum) || totalNum < 0) {
    throw new Error('Total da venda invalido');
  }

  const recebido = valorRecebido == null ? totalNum : Number(valorRecebido);
  if (!Number.isFinite(recebido) || recebido < 0) {
    throw new Error('Valor recebido invalido');
  }

  const totalCentavos = Math.round(totalNum * 100);
  const recebidoCentavos = Math.round(recebido * 100);
  if (recebidoCentavos < totalCentavos) {
    throw new Error('Valor recebido menor que o total');
  }

  return recebidoCentavos / 100;
}

module.exports = { isFiado, normalizarRecebimento };
