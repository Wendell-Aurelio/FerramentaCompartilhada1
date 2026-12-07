// Endereço do backend publicado (ex.: https://minha-api.onrender.com). Vazio = usa o proxy local do Vite.
const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
// Backend gratuito "dorme" quando fica parado: dá mais tempo na primeira chamada online.
const LIMITE_MS = API_URL ? 60000 : 10000;

// Ajusta o caminho das imagens: capas enviadas ficam no backend; ilustrações ficam no frontend.
export function urlImagem(url) {
  if (!url) return '';
  if (url.startsWith('/uploads/')) return `${API_URL}${url}`;
  if (url.startsWith('/')) return `${import.meta.env.BASE_URL}${url.slice(1)}`;
  return url;
}

export async function api(path, { usuarioId, method = 'GET', body, signal } = {}) {
  const multipart = body instanceof FormData;
  let response;
  try { response = await fetch(`${API_URL}/api${path}`, {
    method, signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(LIMITE_MS)]) : AbortSignal.timeout(LIMITE_MS),
    headers: {
      ...(body && !multipart ? { 'Content-Type': 'application/json' } : {}),
      ...(usuarioId ? { 'x-usuario-demo': String(usuarioId) } : {}),
    },
    ...(body ? { body: multipart ? body : JSON.stringify(body) } : {}),
  }); } catch (e) {
    if (signal?.aborted) throw e;
    throw new Error('Não foi possível acessar o servidor. Verifique a conexão e tente novamente.');
  }
  let data;
  try { data = await response.json(); } catch { throw new Error('Não foi possível carregar os dados. Tente novamente em instantes.'); }
  if (!response.ok) throw new Error(data.mensagem || 'Não foi possível concluir a operação.');
  return data;
}
