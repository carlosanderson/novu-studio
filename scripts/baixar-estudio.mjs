// Baixa o Novu Studio com a chave de licença e abre numa pasta temporária.
// Uso (a skill instalar ou atualizar roda isto):
//   node baixar-estudio.mjs --chave NOVU-XXXXXX-XXXXXX-XXXXXX
//   node baixar-estudio.mjs --estudio <pasta do estúdio>     (usa a chave já ativada nele)
// Sai uma linha JSON: {"ok":true,"versao":"0.6.0","pasta":"<onde ficou o estúdio novo>"} ou {"ok":false,"erro":"..."}
// Só usa o Node, sem instalar nada.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

const SERVIDOR = 'https://pifxiuaztxcybzcrmxrt.supabase.co/functions/v1/novu-pacote';
const args = process.argv.slice(2);
const opcao = (n) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const sair = (obj) => {
  console.log(JSON.stringify(obj));
  process.exit(obj.ok ? 0 : 1);
};

let chave = opcao('chave');
if (!chave && opcao('estudio')) {
  try {
    chave = JSON.parse(fs.readFileSync(path.join(opcao('estudio'), '.licenca.json'), 'utf8')).chave;
  } catch {
    sair({ok: false, erro: 'Não achei a chave ativada neste estúdio. Peça a chave para a pessoa (começa com NOVU-).'});
  }
}
chave = String(chave ?? '').trim().toUpperCase();
if (!/^NOVU-[0-9A-F]{6}-[0-9A-F]{6}-[0-9A-F]{6}$/.test(chave)) sair({ok: false, erro: 'Essa chave não está no formato certo. Ela começa com NOVU-.'});

// 1. Pede o link do pacote ao servidor da Novu (ele confere a chave). --arquivo <.tar.gz> é só para testes.
let r, tar;
if (opcao('arquivo')) {
  tar = zlib.gunzipSync(fs.readFileSync(opcao('arquivo')));
  r = {ok: true, versao: 'teste'};
} else try {
  const resp = await fetch(SERVIDOR, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({chave}), signal: AbortSignal.timeout(30000)});
  r = await resp.json();
} catch {
  sair({ok: false, erro: 'Não consegui falar com o servidor da Novu. Confira a internet e tente de novo.'});
}
if (!r?.ok) sair({ok: false, erro: r?.erro || 'A chave não foi aceita.'});

// 2. Baixa o pacote
if (!tar) try {
  const resp = await fetch(r.url, {signal: AbortSignal.timeout(120000)});
  if (!resp.ok) throw new Error();
  tar = zlib.gunzipSync(Buffer.from(await resp.arrayBuffer()));
} catch {
  sair({ok: false, erro: 'O download do estúdio não terminou. Confira a internet e tente de novo.'});
}

// 3. Abre o pacote (formato tar) numa pasta nova
const base = path.join(opcao('destino') ?? os.tmpdir(), `novu-studio-${r.versao}-${Date.now()}`);
fs.mkdirSync(base, {recursive: true});
const texto = (b, i, n) => b.subarray(i, i + n).toString('utf8').replace(/\0.*$/s, '');
let pos = 0, nomeLongo = null, arquivos = 0;
while (pos + 512 <= tar.length) {
  const cab = tar.subarray(pos, pos + 512);
  if (cab.every((x) => x === 0)) break;
  const tam = parseInt(texto(cab, 124, 12).trim() || '0', 8);
  const tipo = String.fromCharCode(cab[156] || 48);
  const corpo = tar.subarray(pos + 512, pos + 512 + tam);
  pos += 512 + Math.ceil(tam / 512) * 512;
  if (tipo === 'g') continue;
  if (tipo === 'x' || tipo === 'L') {
    const m = tipo === 'L' ? corpo.toString('utf8').replace(/\0.*$/s, '') : /\d+ path=([^\n]*)\n/.exec(corpo.toString('utf8'))?.[1];
    if (m) nomeLongo = m;
    continue;
  }
  const prefixo = texto(cab, 345, 155);
  let nome = nomeLongo ?? (prefixo ? `${prefixo}/${texto(cab, 0, 100)}` : texto(cab, 0, 100));
  nomeLongo = null;
  nome = nome.replace(/^\.\//, '');
  if (!nome || path.isAbsolute(nome) || nome.split('/').includes('..')) continue;
  const destino = path.join(base, nome);
  if (tipo === '5') fs.mkdirSync(destino, {recursive: true});
  else if (tipo === '0' || tipo === '\0' || tipo === '7') {
    fs.mkdirSync(path.dirname(destino), {recursive: true});
    fs.writeFileSync(destino, corpo);
    arquivos++;
  }
}
if (!arquivos || !fs.existsSync(path.join(base, 'package.json'))) sair({ok: false, erro: 'O pacote do estúdio veio incompleto. Tente de novo ou fale com o suporte.'});
sair({ok: true, versao: r.versao, pasta: base});
