# Checklist para Dia do Evento

## 📋 Antes do Evento

- [ ] Verificar se a câmera está com bateria carregada
- [ ] Testar o website em um navegador
- [ ] Verificar conexão de internet no local
- [ ] Preparar pasta para receber fotos: `eventos/novo-evento/fotos/`
- [ ] Testar busca por rosto com fotos antigas

## 📸 Durante o Evento

- [ ] Tirar fotos do evento
- [ ] Nomear fotos de forma descritiva (ex: `IMG_0001.jpg`, `foto_familia_silva.jpg`)
- [ ] Manter fotos organizadas em uma pasta
- [ ] Fazer backup das fotos em outro dispositivo

## 🖥️ Após o Evento (Preparação)

### 1. Organizar Fotos

```bash
# Copiar fotos para a pasta do evento
cp /caminho/das/fotos/* eventos/novo-evento/fotos/

# Verificar se todas as fotos foram copiadas
ls -la eventos/novo-evento/fotos/
```

### 2. Gerar Miniaturas

```bash
# Executar script de geração de miniaturas
python3 scripts/make_thumbs.py novo-evento

# Verificar se as miniaturas foram geradas
ls -la eventos/novo-evento/thumbs/
```

### 3. Atualizar Lista de Eventos

Edite o arquivo `eventos/events.json` e adicione o novo evento:

```json
{
  "id": "novo-evento",
  "name": "Nome do Evento",
  "date": "15 de Novembro de 2025",
  "description": "Descrição do evento",
  "photoCount": 150,
  "thumbnail": "/eventos/novo-evento/thumbs/mosaic.jpg"
}
```

### 4. Testar Localmente

```bash
# Inicie o servidor de desenvolvimento
npm run dev

# Acesse http://localhost:5173
# Teste:
# - Selecionar o novo evento
# - Buscar por rosto (upload de selfie)
# - Buscar por nome de arquivo
# - Download de fotos
```

### 5. Fazer Build para Produção

```bash
# Compilar para produção
npm run build

# Verificar se a pasta 'dist' foi criada
ls -la dist/
```

### 6. Deploy na Netlify

#### Opção A: Deploy Manual

1. Acesse https://app.netlify.com
2. Clique em "Add new site" → "Deploy manually"
3. Arraste a pasta `dist` para fazer upload
4. Aguarde o deploy completar
5. Copie o link gerado

#### Opção B: Deploy com Git

1. Faça push para GitHub:
   ```bash
   git add .
   git commit -m "Novo evento: novo-evento"
   git push
   ```
2. O Netlify fará deploy automaticamente (se configurado)

## 🔗 Após Deploy

- [ ] Copiar link do site
- [ ] Testar link em diferentes navegadores
- [ ] Testar em dispositivo móvel
- [ ] Compartilhar link com clientes via:
  - [ ] WhatsApp
  - [ ] Email
  - [ ] Instagram
  - [ ] Facebook
  - [ ] SMS

## 📱 Teste de Funcionalidades

### Busca por Rosto

1. Abra o site no navegador
2. Selecione o evento
3. Clique em "Buscar por Rosto"
4. Envie uma selfie
5. Verifique se encontrou fotos corretas
6. Teste com diferentes pessoas

### Busca por Nome

1. Clique em "Buscar por Nome"
2. Digite parte de um nome de arquivo (ex: "IMG")
3. Verifique se encontrou as fotos corretas
4. Teste com diferentes termos

### Download

1. Clique em "Baixar" em uma foto
2. Verifique se o download funciona
3. Teste "Baixar Tudo em ZIP"

## 🐛 Solução de Problemas

### Fotos não aparecem no site

```bash
# Verifique se as fotos estão na pasta correta
ls -la eventos/novo-evento/fotos/

# Verifique se as miniaturas foram geradas
ls -la eventos/novo-evento/thumbs/

# Verifique se o list.json foi criado
cat eventos/novo-evento/thumbs/list.json
```

### Busca por rosto não funciona

- Certifique-se de que a foto é clara e bem iluminada
- O rosto deve ser frontal e ocupar pelo menos 10% da imagem
- Tente com outra foto
- Verifique se o navegador suporta WebGL

### Mosáico não aparece

```bash
# Verifique se o mosáico foi gerado
ls -la eventos/novo-evento/thumbs/mosaic.jpg

# Se não existir, execute novamente
python3 scripts/make_thumbs.py novo-evento
```

### Erro ao fazer deploy

- Verifique se a pasta `dist` existe
- Verifique se há arquivos na pasta `dist`
- Tente fazer deploy novamente
- Limpe o cache do navegador

## 📊 Monitoramento

### Após Deploy

- Monitorar feedback dos clientes
- Anotar problemas relatados
- Testar em diferentes dispositivos
- Verificar se o site está rápido

### Métricas

- Tempo de carregamento
- Número de fotos encontradas
- Taxa de sucesso da busca por rosto
- Feedback dos clientes

## 🗑️ Limpeza

### Após Evento Finalizado

```bash
# Fazer backup das fotos
cp -r eventos/novo-evento/ backups/novo-evento-backup/

# Opcional: Remover fotos do servidor (para economizar espaço)
# rm -rf eventos/novo-evento/fotos/

# Manter apenas miniaturas e mosáico
```

## 💡 Dicas

1. **Nomeação de Fotos**: Use nomes descritivos para facilitar busca por nome
   - Bom: `IMG_0001.jpg`, `familia_silva.jpg`, `casal_joao_maria.jpg`
   - Ruim: `DSC00001.jpg`, `foto.jpg`, `imagem.jpg`

2. **Iluminação**: Fotos bem iluminadas melhoram o reconhecimento facial

3. **Quantidade de Fotos**: Máximo ~800 miniaturas por padrão
   - Se tiver mais, considere dividir em múltiplos eventos

4. **Backup**: Sempre faça backup das fotos originais

5. **Privacidade**: Respeite a privacidade dos clientes
   - Peça permissão antes de publicar
   - Forneça opção de remoção de fotos

## 📞 Contato para Suporte

Se encontrar problemas:

1. Consulte o README.md
2. Verifique a seção "Troubleshooting"
3. Abra uma issue no GitHub
4. Entre em contato com suporte

---

**Última atualização**: Novembro de 2025
