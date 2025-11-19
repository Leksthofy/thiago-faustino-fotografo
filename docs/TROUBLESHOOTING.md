# Guia de Troubleshooting

Soluções para problemas comuns ao usar o site.

## 🔧 Problemas de Instalação

### "npm: command not found"

**Problema**: Node.js não está instalado

**Solução**:
- Windows: Baixe de https://nodejs.org/
- macOS: `brew install node`
- Linux: `sudo apt-get install nodejs npm`

Verifique:
```bash
node --version
npm --version
```

### "pip3: command not found"

**Problema**: Python não está instalado

**Solução**:
- Windows: Baixe de https://www.python.org/
- macOS: `brew install python3`
- Linux: `sudo apt-get install python3 python3-pip`

Verifique:
```bash
python3 --version
pip3 --version
```

### "Pillow not found"

**Problema**: Biblioteca Pillow não está instalada

**Solução**:
```bash
pip3 install Pillow
```

Verifique:
```bash
python3 -c "from PIL import Image; print('OK')"
```

## 🚀 Problemas de Desenvolvimento

### "Port 3000 already in use"

**Problema**: Outra aplicação está usando a porta 3000

**Solução - macOS/Linux**:
```bash
# Encontre o processo
lsof -ti:3000

# Mate o processo
kill -9 <PID>

# Ou use outra porta
PORT=3001 npm run dev
```

**Solução - Windows**:
```powershell
# Encontre o processo
netstat -ano | findstr :3000

# Mate o processo
taskkill /PID <PID> /F

# Ou use outra porta
$env:PORT=3001; npm run dev
```

### "Cannot find module 'vite'"

**Problema**: Dependências não foram instaladas

**Solução**:
```bash
# Limpe cache
rm -rf node_modules package-lock.json

# Reinstale
npm install
```

### "Vite server not starting"

**Problema**: Erro ao iniciar servidor de desenvolvimento

**Solução**:
```bash
# Verifique se há erros
npm run dev

# Se houver erro de porta
PORT=5174 npm run dev

# Limpe cache
rm -rf .vite

# Tente novamente
npm run dev
```

## 📸 Problemas com Fotos

### "Nenhuma foto aparece no site"

**Checklist**:

1. Verifique se as fotos estão na pasta correta:
```bash
ls -la eventos/seu-evento/fotos/
```

2. Verifique se as miniaturas foram geradas:
```bash
ls -la eventos/seu-evento/thumbs/
```

3. Verifique se o list.json foi criado:
```bash
cat eventos/seu-evento/thumbs/list.json
```

4. Verifique o events.json:
```bash
cat eventos/events.json
```

5. Verifique o console do navegador (F12) para erros

### "Erro ao gerar miniaturas"

**Problema**: Script make_thumbs.py falha

**Solução**:

```bash
# Verifique permissões
chmod -R 755 eventos/

# Verifique formato das fotos
file eventos/seu-evento/fotos/*

# Execute com debug
python3 -u scripts/make_thumbs.py seu-evento

# Se ainda falhar, verifique Pillow
python3 -c "from PIL import Image; print(Image.OPEN)"
```

### "Fotos muito grandes/lenta"

**Problema**: Fotos originais são muito grandes

**Solução**:

1. Comprima as fotos antes:
```bash
# macOS/Linux com ImageMagick
convert input.jpg -quality 85 -resize 2000x2000 output.jpg

# Ou use online: https://tinypng.com/
```

2. Aumente o limite de upload no server.js:
```javascript
limits: { fileSize: 1000 * 1024 * 1024 } // 1GB
```

## 🔍 Problemas com Busca por Rosto

### "Nenhum rosto detectado"

**Problema**: Face-api.js não consegue detectar rosto

**Causas**:
- Foto muito escura ou desfocada
- Rosto muito pequeno na imagem
- Ângulo muito lateral

**Solução**:
- Use foto clara e bem iluminada
- Rosto deve ocupar pelo menos 10% da imagem
- Tente ângulo frontal
- Teste em outro navegador

### "Processamento muito lento"

**Problema**: Busca demora muito tempo

**Causas**:
- Muitas miniaturas (>800)
- Navegador lento
- Computador com pouca RAM

**Solução**:

1. Reduza número de miniaturas:
```bash
# Edite scripts/make_thumbs.py
MAX_THUMBS = 400  # Reduza de 800
```

2. Use navegador mais rápido (Chrome/Edge)

3. Feche outras abas/aplicações

4. Considere usar backend com Faiss

### "Modelos não carregam (face-api.js)"

**Problema**: "Failed to load face-api models"

**Causas**:
- Sem conexão de internet
- CDN indisponível
- Bloqueio de CORS

**Solução**:

1. Verifique conexão:
```bash
ping cdn.jsdelivr.net
```

2. Tente outro CDN no faceApi.js:
```javascript
// Altere de:
const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.13/model/'

// Para:
const MODEL_URL = 'https://unpkg.com/@vladmandic/face-api@1.7.13/model/'
```

3. Limpe cache do navegador (Ctrl+Shift+Delete)

### "Busca por rosto retorna resultados errados"

**Problema**: Encontra fotos de pessoas diferentes

**Solução**:

1. Reduza o threshold (mais rigoroso):
```javascript
// De 0.55 para 0.45
const threshold = 0.45
```

2. Use selfie mais clara

3. Teste com diferentes fotos

4. Considere usar backend com DeepFace

## 🌐 Problemas de Deploy

### "Deploy falha na Netlify"

**Problema**: Erro ao fazer deploy

**Checklist**:

1. Verifique se build funciona localmente:
```bash
npm run build
```

2. Verifique se pasta dist foi criada:
```bash
ls -la dist/
```

3. Verifique arquivo netlify.toml:
```toml
[build]
command = "npm run build"
publish = "dist"
```

4. Verifique logs no Netlify Dashboard

### "Site fica em branco após deploy"

**Problema**: Página branca sem erros

**Solução**:

1. Verifique console do navegador (F12)

2. Verifique se arquivos foram carregados (Network tab)

3. Limpe cache (Ctrl+Shift+Delete)

4. Verifique se events.json está acessível:
```
https://seu-site.netlify.app/eventos/events.json
```

5. Se não estiver, adicione ao netlify.toml:
```toml
[[redirects]]
from = "/eventos/*"
to = "/eventos/:splat"
status = 200
```

### "CORS error ao carregar fotos"

**Problema**: "Access to XMLHttpRequest has been blocked by CORS"

**Solução**:

1. Adicione headers no netlify.toml:
```toml
[[headers]]
for = "/*"
[headers.values]
"Access-Control-Allow-Origin" = "*"
"Access-Control-Allow-Methods" = "GET, OPTIONS"
```

2. Ou configure no server.js:
```javascript
app.use(cors({
  origin: '*',
  credentials: false
}))
```

## 🔒 Problemas de Segurança

### "Aviso de certificado SSL"

**Problema**: "Your connection is not private"

**Solução**:
- Use HTTPS (Netlify fornece automaticamente)
- Aguarde 24h para certificado ser emitido
- Limpe cache do navegador

### "Painel de admin não funciona"

**Problema**: Senha não funciona

**Solução**:

1. Verifique a senha padrão: `admin123`

2. Altere em .env:
```env
ADMIN_PASSWORD=sua-nova-senha
```

3. Reinicie o servidor

## 📱 Problemas Mobile

### "Câmera não funciona"

**Problema**: "Camera permission denied"

**Solução**:

1. Verifique permissões do navegador
2. Tente em navegador diferente
3. Tente em modo incógnito
4. Reinicie o navegador

### "Site lento no mobile"

**Problema**: Navegação lenta

**Solução**:

1. Reduza número de miniaturas
2. Use WiFi em vez de dados móveis
3. Feche outras abas
4. Tente navegador mais rápido (Chrome)

### "Tela fica preta ao tirar foto"

**Problema**: Câmera não funciona corretamente

**Solução**:

1. Verifique permissões
2. Reinicie o navegador
3. Tente outro navegador
4. Reinicie o dispositivo

## 🗄️ Problemas de Banco de Dados

### "Erro ao salvar evento"

**Problema**: Upload falha

**Solução**:

1. Verifique espaço em disco:
```bash
df -h
```

2. Verifique permissões:
```bash
chmod -R 755 eventos/
```

3. Verifique limite de upload no server.js

4. Verifique logs do servidor

## 📊 Problemas de Performance

### "Site carrega muito lentamente"

**Checklist**:

1. Verifique tamanho das fotos:
```bash
du -sh eventos/
```

2. Verifique número de miniaturas:
```bash
ls eventos/seu-evento/thumbs/ | wc -l
```

3. Otimize com:
```bash
# Comprimir miniaturas
python3 scripts/optimize_thumbs.py seu-evento

# Reduzir número de miniaturas
python3 scripts/make_thumbs.py seu-evento --max-thumbs 400
```

4. Use CDN (Cloudflare, R2)

## 🆘 Quando Nada Funciona

### Passo 1: Limpe Tudo

```bash
# Limpe cache e dependências
rm -rf node_modules dist .cache
npm install
npm run build
```

### Passo 2: Verifique Logs

```bash
# Desenvolvimento
npm run dev 2>&1 | tee debug.log

# Produção
# Verifique logs no Netlify Dashboard
```

### Passo 3: Teste Isoladamente

```bash
# Teste Python
python3 scripts/make_thumbs.py caminhada-mulheres

# Teste Node.js
node server.js

# Teste build
npm run build
```

### Passo 4: Procure Ajuda

1. Consulte a documentação
2. Procure no GitHub Issues
3. Abra uma issue no GitHub
4. Entre em contato com suporte

## 📞 Informações de Debug

Quando pedir ajuda, forneça:

```bash
# Versões
node --version
npm --version
python3 --version

# Erro completo (copie e cole)
npm run dev 2>&1

# Logs do navegador (F12 > Console)

# Sistema operacional
uname -a  # macOS/Linux
systeminfo  # Windows
```

---

**Última atualização**: Novembro de 2025

**Dica**: Salve este arquivo para referência rápida!
