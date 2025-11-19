# Thiago Faustino fotógrafo — Memórias eternas

Um website moderno e responsivo para fotógrafos compartilharem e gerenciarem fotos de eventos, com busca por reconhecimento facial e por nome de arquivo, totalmente gratuito e pronto para deploy.

## 🎯 Características

- **Busca por Reconhecimento Facial**: Clientes podem fazer upload de uma selfie para encontrar suas fotos automaticamente
- **Busca por Nome**: Busca simples por nome de arquivo
- **Mosáico Dinâmico**: Fundo gerado automaticamente com miniaturas do evento
- **Design Responsivo**: Funciona perfeitamente em desktop, tablet e mobile
- **Tema Escuro Cinemático**: Interface moderna e elegante
- **Painel de Administração**: Gerenciamento simples de eventos (MVP)
- **Privacidade**: Sem rastreamento externo, dados processados localmente
- **Gratuito**: Sem custos de hospedagem ou processamento

## 📋 Requisitos

- Node.js 16+ e npm/pnpm
- Python 3.8+ (para gerar miniaturas)
- Pillow (PIL): `pip3 install Pillow`
- Navegador moderno com suporte a WebGL (para face-api.js)

## 🚀 Início Rápido

### 1. Instalação Local

```bash
# Clone ou extraia o repositório
cd thiago-faustino-fotografo

# Instale as dependências
npm install
# ou
pnpm install

# Configure o arquivo .env
cp .env.example .env

# Inicie o servidor de desenvolvimento
npm run dev
```

O site estará disponível em `http://localhost:5173` (frontend) e a API em `http://localhost:3000`.

### 2. Preparar Fotos de um Evento

```bash
# 1. Crie uma pasta com as fotos do evento
mkdir -p eventos/seu-evento/fotos
cp /caminho/das/fotos/* eventos/seu-evento/fotos/

# 2. Gere as miniaturas
python3 scripts/make_thumbs.py seu-evento

# 3. Atualize o arquivo events.json
# Adicione o novo evento à lista
```

### 3. Deploy na Netlify

#### Opção A: Deploy Manual

```bash
# Build da aplicação
npm run build

# Fazer deploy da pasta 'dist' na Netlify
# 1. Acesse https://app.netlify.com
# 2. Clique em "Add new site" > "Deploy manually"
# 3. Arraste a pasta 'dist' para fazer upload
```

#### Opção B: Deploy com Git

```bash
# Fazer push para GitHub
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/seu-usuario/thiago-faustino-fotografo.git
git push -u origin main

# Na Netlify:
# 1. Conecte seu repositório GitHub
# 2. Configure Build Command: npm run build
# 3. Configure Publish directory: dist
# 4. Clique em Deploy
```

## 📸 Estrutura de Arquivos

```
thiago-faustino-fotografo/
├── src/
│   ├── components/
│   │   ├── EventList.jsx           # Lista de eventos
│   │   ├── EventDetail.jsx         # Detalhes do evento
│   │   ├── FaceSearch.jsx          # Busca por rosto
│   │   ├── NameSearch.jsx          # Busca por nome
│   │   ├── Mosaic.jsx              # Mosáico de fundo
│   │   └── AdminPanel.jsx          # Painel de admin
│   ├── utils/
│   │   └── faceApi.js              # Utilitários de face-api.js
│   ├── App.jsx                     # Componente principal
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── public/                         # Arquivos estáticos
├── eventos/
│   ├── events.json                 # Lista de eventos
│   └── [evento-id]/
│       ├── fotos/                  # Fotos originais
│       └── thumbs/
│           ├── list.json           # Lista de miniaturas
│           ├── mosaic.jpg          # Mosáico gerado
│           └── [foto]_thumb.jpg    # Miniaturas (120x120)
├── scripts/
│   └── make_thumbs.py              # Script para gerar miniaturas
├── server.js                       # Servidor Express
├── vite.config.js                  # Configuração Vite
├── package.json
├── .env.example
└── README.md
```

## 🔍 Busca por Reconhecimento Facial

### Como Funciona

1. **Client-side (Padrão - Recomendado)**:
   - Usa `face-api.js` (fork @vladmandic)
   - Modelos carregados do CDN
   - Processamento no navegador (sem enviar fotos para servidor)
   - Privacidade garantida

2. **Configuração do Threshold**:
   - Padrão: 0.55 (55% de similaridade)
   - Valores menores = mais rigoroso (menos falsos positivos)
   - Valores maiores = mais permissivo (mais resultados)

### Solução de Problemas

**"Nenhum rosto detectado"**:
- Certifique-se de que a foto é clara e bem iluminada
- O rosto deve ocupar pelo menos 10% da imagem
- Tente com ângulo frontal

**"Processamento muito lento"**:
- Reduza o número de miniaturas (máximo ~800 por padrão)
- Use um navegador mais rápido (Chrome/Edge recomendado)
- Considere usar a solução server-side para grandes eventos

**"Modelos não carregam"**:
- Verifique sua conexão de internet
- Limpe o cache do navegador
- Tente em outro navegador

## 📱 Busca por Nome

- Busca simples e rápida por nome de arquivo
- Não diferencia maiúsculas de minúsculas
- Suporta busca parcial (ex: "IMG" encontra "IMG_0001.jpg")

## ⚙️ Configuração Avançada

### Variáveis de Ambiente

```env
# Porta do servidor
PORT=3000

# Ambiente
NODE_ENV=development

# Senha do painel de admin (MVP)
ADMIN_PASSWORD=admin123

# Threshold padrão para face-api
FACE_API_THRESHOLD=0.55

# URL da aplicação
APP_URL=http://localhost:3000
```

### Cloudflare R2 (Produção)

Para usar Cloudflare R2 em produção:

```env
R2_ACCOUNT_ID=seu_account_id
R2_ACCESS_KEY_ID=seu_access_key
R2_SECRET_ACCESS_KEY=seu_secret_key
R2_BUCKET_NAME=seu_bucket_name
```

Instruções completas em `docs/r2-setup.md`.

## 🔒 Privacidade e Segurança

### Aviso de Privacidade

O site inclui um aviso de privacidade que deve ser customizado:

1. Edite `src/components/PrivacyNotice.jsx`
2. Explique como as fotos são armazenadas
3. Forneça instruções de remoção

### Dados Pessoais

- Fotos são armazenadas apenas no servidor/R2
- Descritores de rosto são processados localmente (não armazenados)
- Nenhum rastreamento externo
- GDPR compliant (com configuração adequada)

### Remoção de Fotos

Para remover fotos de um evento:

```bash
# 1. Remova o evento do events.json
# 2. Delete a pasta do evento
rm -rf eventos/seu-evento/

# 3. Faça deploy novamente
npm run build
# Deploy na Netlify
```

## 📦 Download em ZIP

Clientes podem baixar todas as fotos encontradas em um único ZIP:

```javascript
// Implementado em EventDetail.jsx
// Usa JSZip para criar o arquivo no navegador
```

## 🛠️ Desenvolvimento

### Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev              # Inicia servidor de desenvolvimento

# Build
npm run build            # Compila para produção

# Preview
npm run preview          # Visualiza build de produção

# Gerar miniaturas
npm run make-thumbs      # Gera miniaturas para um evento

# Servir estaticamente
npm run serve            # Serve a pasta dist
```

### Estrutura de Componentes

- **EventList**: Exibe lista de eventos
- **EventDetail**: Detalhes do evento com busca
- **FaceSearch**: Interface de busca por rosto
- **NameSearch**: Interface de busca por nome
- **Mosaic**: Exibe mosáico de fundo
- **AdminPanel**: Gerenciamento de eventos

## 🚀 Deploy em Outras Plataformas

### Vercel

```bash
# Instale Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Render

```bash
# Conecte seu repositório GitHub
# Configure Build Command: npm run build
# Configure Start Command: node server.js
```

### Railway

Semelhante ao Render, conecte seu repositório e configure os comandos.

## 📊 Performance

- **Miniaturas**: 120x120 JPEG (otimizado)
- **Mosáico**: Máximo 800 miniaturas (configurável)
- **Face-api**: ~2-5 segundos por foto (depende do navegador)
- **Tamanho do site**: ~2.5MB (sem fotos)

## 🐛 Troubleshooting

### "Cannot find module 'face-api'"

```bash
# O módulo é carregado do CDN, não via npm
# Verifique sua conexão de internet
# Limpe o cache do navegador
```

### "Porta 3000 já está em uso"

```bash
# Use outra porta
PORT=3001 npm run dev

# Ou mate o processo
lsof -ti:3000 | xargs kill -9  # macOS/Linux
netstat -ano | findstr :3000   # Windows
```

### "Erro ao gerar miniaturas"

```bash
# Verifique se Pillow está instalado
pip3 install --upgrade Pillow

# Verifique permissões de pasta
chmod -R 755 eventos/

# Verifique se as fotos estão no formato correto
file eventos/seu-evento/fotos/*
```

## 📝 Checklist para Thiago

Antes de usar o site em um evento:

- [ ] Preparar pasta com fotos do evento
- [ ] Executar `python3 scripts/make_thumbs.py seu-evento`
- [ ] Atualizar `eventos/events.json` com novo evento
- [ ] Testar busca por rosto com algumas fotos
- [ ] Testar busca por nome
- [ ] Fazer deploy na Netlify
- [ ] Compartilhar link com clientes
- [ ] Monitorar feedback
- [ ] Após evento, arquivar fotos

## 📞 Suporte

Para problemas ou sugestões:

1. Verifique a seção "Troubleshooting"
2. Consulte a documentação em `docs/`
3. Abra uma issue no GitHub

## 📄 Licença

MIT License - Veja `LICENSE` para detalhes.

## 🙏 Créditos

- **face-api.js**: @vladmandic fork
- **Vite**: Build tool
- **React**: Framework UI
- **Sharp**: Processamento de imagens
- **Express**: Servidor web

---

**Versão**: 1.0.0  
**Última atualização**: Novembro de 2025  
**Autor**: Thiago Faustino Fotógrafo
