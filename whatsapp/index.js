const GRAPH_API_VERSION = process.env.WHATSAPP_GRAPH_API_VERSION || 'v23.0';

function onlyDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

function normalizarTelefone(value) {
  const digits = onlyDigits(value);
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  if (digits.length >= 12 && digits.length <= 15) return digits;
  throw new Error('O telefone do cliente precisa incluir DDD e ter um número válido.');
}

function validarConfiguracao(config) {
  const erros = [];
  if (config.whatsapp_habilitado !== '1') erros.push('WhatsApp automático desabilitado');
  if (!String(config.whatsapp_phone_number_id || '').trim()) erros.push('Phone Number ID ausente');
  if (!String(config.whatsapp_access_token || '').trim()) erros.push('Token de acesso ausente');
  if (!String(config.whatsapp_template_name || '').trim()) erros.push('Nome do modelo aprovado ausente');
  if (!String(config.whatsapp_template_language || '').trim()) erros.push('Idioma do modelo ausente');
  return { ok: erros.length === 0, erros };
}

function montarMensagemOs(os, telefone, config) {
  const total = Number(os.valor_venda) > 0 ? Number(os.valor_venda) : Number(os.valor_previsto) || 0;
  const aparelho = [os.marca, os.modelo || os.equipamento].filter(Boolean).join(' ') || 'serviço';
  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: normalizarTelefone(telefone),
    type: 'template',
    template: {
      name: String(config.whatsapp_template_name || '').trim(),
      language: { code: String(config.whatsapp_template_language || 'pt_BR').trim() },
      components: [{
        type: 'body',
        parameters: [
          { type: 'text', text: String(os.cliente_nome || 'cliente').slice(0, 256) },
          { type: 'text', text: `#${os.id} - ${aparelho}`.slice(0, 256) },
          { type: 'text', text: `R$ ${total.toFixed(2).replace('.', ',')}` }
        ]
      }]
    }
  };
}

async function enviarOSPronta(os, telefone, config, fetchImpl = globalThis.fetch) {
  const status = validarConfiguracao(config);
  if (!status.ok) throw new Error(`WhatsApp não está pronto: ${status.erros.join('; ')}`);
  if (typeof fetchImpl !== 'function') throw new Error('O runtime não oferece suporte a requisições HTTP para o WhatsApp.');

  const phoneNumberId = String(config.whatsapp_phone_number_id || '').trim();
  if (!/^\d{5,30}$/.test(phoneNumberId)) throw new Error('Phone Number ID inválido.');
  const body = JSON.stringify(montarMensagemOs(os, telefone, config));

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  let response;
  try {
    response = await fetchImpl(`https://graph.facebook.com/${GRAPH_API_VERSION}/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.whatsapp_access_token}`,
        'Content-Type': 'application/json'
      },
      body,
      signal: controller.signal
    });
  } catch (err) {
    if (err && err.name === 'AbortError') throw new Error('Tempo limite ao enviar a mensagem pelo WhatsApp.');
    throw new Error(`Falha de conexão com a API do WhatsApp: ${err.message}`);
  } finally {
    clearTimeout(timeout);
  }

  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(`A API do WhatsApp retornou uma resposta inválida (HTTP ${response.status}).`);
  }
  if (!response.ok) {
    throw new Error(data.error?.message || `A API do WhatsApp recusou a mensagem (HTTP ${response.status}).`);
  }
  const messageId = data.messages?.[0]?.id;
  if (!messageId) throw new Error('A API do WhatsApp não confirmou o envio da mensagem.');
  return { messageId, telefone: normalizarTelefone(telefone) };
}

module.exports = {
  normalizarTelefone,
  validarConfiguracao,
  montarMensagemOs,
  enviarOSPronta
};
