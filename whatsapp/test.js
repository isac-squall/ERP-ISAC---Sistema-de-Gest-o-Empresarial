const assert = require('assert');
const whatsapp = require('./index');

assert.strictEqual(whatsapp.normalizarTelefone('(84) 99999-0000'), '5584999990000');
assert.strictEqual(whatsapp.normalizarTelefone('+55 84 3333-0000'), '558433330000');
assert.strictEqual(whatsapp.validarConfiguracao({
  whatsapp_habilitado: '1',
  whatsapp_phone_number_id: '1234567890',
  whatsapp_access_token: 'token',
  whatsapp_template_name: 'os_pronta',
  whatsapp_template_language: 'pt_BR'
}).ok, true);

const config = {
  whatsapp_habilitado: '1',
  whatsapp_phone_number_id: '1234567890',
  whatsapp_access_token: 'secret-token',
  whatsapp_template_name: 'os_pronta',
  whatsapp_template_language: 'pt_BR'
};
const os = { id: 12, cliente_nome: 'Ana', equipamento: 'Notebook', valor_venda: 350 };
const payload = whatsapp.montarMensagemOs(os, '84999990000', config);
assert.strictEqual(payload.to, '5584999990000');
assert.strictEqual(payload.template.name, 'os_pronta');
assert.deepStrictEqual(payload.template.components[0].parameters.map(p => p.text), [
  'Ana', '#12 - Notebook', 'R$ 350,00'
]);

async function run() {
  let request;
  const result = await whatsapp.enviarOSPronta(os, '84999990000', config, async (url, options) => {
    request = { url, options };
    return {
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ messages: [{ id: 'wamid.test' }] })
    };
  });
  assert.strictEqual(result.messageId, 'wamid.test');
  assert.match(request.url, /graph\.facebook\.com\/v\d+\.0\/1234567890\/messages$/);
  assert.strictEqual(request.options.headers.Authorization, 'Bearer secret-token');

  await assert.rejects(
    whatsapp.enviarOSPronta(os, '84999990000', config, async () => ({
      ok: false,
      status: 400,
      text: async () => JSON.stringify({ error: { message: 'Template not approved' } })
    })),
    /Template not approved/
  );
  await assert.rejects(
    whatsapp.enviarOSPronta(os, '84999990000', { ...config, whatsapp_access_token: '' }, async () => {}),
    /Token de acesso ausente/
  );

  console.log('Todos os testes do WhatsApp passaram.');
}

run().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
