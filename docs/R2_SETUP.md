# Configuração do Cloudflare R2

Guia completo para usar Cloudflare R2 como armazenamento de fotos em produção.

## 🎯 Por que usar R2?

- **Gratuito**: 10GB de armazenamento gratuito por mês
- **Rápido**: CDN integrado
- **Confiável**: Infraestrutura global
- **Seguro**: Controle de acesso granular

## 📋 Pré-requisitos

- Conta Cloudflare (gratuita)
- Acesso ao painel de controle do Cloudflare

## 🚀 Passo 1: Criar Bucket R2

1. Acesse https://dash.cloudflare.com/
2. Clique em "R2" no menu lateral
3. Clique em "Create bucket"
4. Nome do bucket: `thiago-faustino-fotos`
5. Clique em "Create bucket"

## 🔑 Passo 2: Gerar Credenciais

1. No painel R2, clique em "Settings"
2. Vá para "API tokens"
3. Clique em "Create API token"
4. Configure:
   - **Token name**: `thiago-faustino-app`
   - **Permissions**: 
     - ✓ Object Read
     - ✓ Object Write
     - ✓ Object Delete
   - **Bucket**: Selecione `thiago-faustino-fotos`
5. Clique em "Create Token"
6. Copie e guarde com segurança:
   - Access Key ID
   - Secret Access Key

## 🔗 Passo 3: Configurar CORS

1. No bucket, vá para "Settings"
2. Clique em "CORS"
3. Adicione a seguinte configuração:

```json
[
  {
    "AllowedOrigins": ["https://seu-dominio.com"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedHeaders": ["*"],
    "MaxAgeSeconds": 3600
  }
]
```

## 📝 Passo 4: Configurar Variáveis de Ambiente

Crie um arquivo `.env` com:

```env
R2_ACCOUNT_ID=seu_account_id
R2_ACCESS_KEY_ID=sua_access_key
R2_SECRET_ACCESS_KEY=sua_secret_key
R2_BUCKET_NAME=thiago-faustino-fotos
R2_ENDPOINT=https://seu_account_id.r2.cloudflarestorage.com
```

### Como obter Account ID:

1. Acesse https://dash.cloudflare.com/
2. Clique em "R2"
3. Copie o Account ID mostrado na página

## 🔧 Passo 5: Implementar Upload para R2

Edite `server.js`:

```javascript
import AWS from 'aws-sdk'

const s3 = new AWS.S3({
  accessKeyId: process.env.R2_ACCESS_KEY_ID,
  secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  endpoint: process.env.R2_ENDPOINT,
  s3ForcePathStyle: true,
  signatureVersion: 'v4'
})

async function uploadToR2(filePath, fileName) {
  const fileContent = fs.readFileSync(filePath)
  
  const params = {
    Bucket: process.env.R2_BUCKET_NAME,
    Key: `fotos/${fileName}`,
    Body: fileContent,
    ContentType: 'image/jpeg'
  }
  
  return new Promise((resolve, reject) => {
    s3.upload(params, (err, data) => {
      if (err) reject(err)
      else resolve(data)
    })
  })
}
```

## 🌐 Passo 6: Configurar Domínio Customizado (Opcional)

1. No bucket R2, vá para "Settings"
2. Clique em "Custom Domain"
3. Adicione seu domínio (ex: `fotos.thiago-faustino.com`)
4. Configure DNS no seu registrador

## 🔒 Passo 7: Configurar Acesso Público (Apenas Leitura)

1. No bucket, vá para "Settings"
2. Clique em "Public Access"
3. Configure a política:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::thiago-faustino-fotos/thumbs/*"
    }
  ]
}
```

## 📦 Passo 8: Instalar Dependência

```bash
npm install aws-sdk
```

## 🧪 Passo 9: Testar Upload

```bash
# Criar arquivo de teste
echo "teste" > test.txt

# Fazer upload
node -e "
const AWS = require('aws-sdk');
const fs = require('fs');

const s3 = new AWS.S3({
  accessKeyId: process.env.R2_ACCESS_KEY_ID,
  secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  endpoint: process.env.R2_ENDPOINT,
  s3ForcePathStyle: true
});

const params = {
  Bucket: process.env.R2_BUCKET_NAME,
  Key: 'test.txt',
  Body: fs.readFileSync('test.txt')
};

s3.upload(params, (err, data) => {
  if (err) console.error('Erro:', err);
  else console.log('Sucesso:', data.Location);
});
"
```

## 🎯 Estrutura de Pastas no R2

```
thiago-faustino-fotos/
├── fotos/
│   ├── evento-1/
│   │   ├── IMG_0001.jpg
│   │   ├── IMG_0002.jpg
│   │   └── ...
│   └── evento-2/
│       └── ...
├── thumbs/
│   ├── evento-1/
│   │   ├── IMG_0001_thumb.jpg
│   │   ├── IMG_0002_thumb.jpg
│   │   └── mosaic.jpg
│   └── evento-2/
│       └── ...
└── descriptors/
    ├── evento-1.json
    └── evento-2.json
```

## 🚀 Deploy em Produção

1. Configure variáveis de ambiente no Netlify:
   - Settings → Environment
   - Adicione todas as variáveis R2

2. Faça push para GitHub

3. Netlify fará deploy automaticamente

## 💰 Custos

- **Armazenamento**: $0.015/GB/mês (primeiros 10GB gratuitos)
- **Requisições**: $0.36/milhão de requisições GET, $4.50/milhão PUT
- **Largura de banda**: $0.02/GB (primeiros 10GB gratuitos)

## 🐛 Solução de Problemas

### "Access Denied"

- Verifique credenciais
- Verifique permissões do token
- Verifique CORS

### "Bucket not found"

- Verifique nome do bucket
- Verifique Account ID
- Verifique endpoint

### "Upload muito lento"

- Use compressão
- Divida em múltiplos uploads
- Considere usar CloudFlare Workers

## 📚 Referências

- [Documentação R2](https://developers.cloudflare.com/r2/)
- [AWS SDK para Node.js](https://docs.aws.amazon.com/AWSJavaScriptSDK/latest/)
- [Cloudflare CORS](https://developers.cloudflare.com/r2/api/s3/cors/)

---

**Última atualização**: Novembro de 2025
