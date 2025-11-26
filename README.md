# Cadê Meu Salário?

Extensão que mostra quantas horas você precisa trabalhar para comprar produtos que vê na internet.

---

## Como funciona

1. Você informa seu salário mensal e quantas horas trabalha por semana
2. A extensão calcula quanto vale sua hora de trabalho
3. Ao navegar em sites de compras, passe o mouse sobre os preços
4. Uma tag aparece mostrando quantas horas/dias/semanas/meses/anos (!!!) você precisa trabalhar para comprar aquele produto

---

## Como instalar

### Google Chrome / Edge / Brave

1. Baixe o arquivo `cade-meu-salario-chrome.zip`
2. Extraia o conteúdo para uma pasta no seu computador
3. Abra o navegador e acesse:
   - Chrome: `chrome://extensions/`
   - Edge: `edge://extensions/`
   - Brave: `brave://extensions/`
4. Ative o **Modo do desenvolvedor** (botão no canto superior direito)
5. Clique em **Carregar sem compactação**
6. Selecione a pasta que você extraiu
7. Pronto! O ícone da extensão aparecerá na barra de ferramentas

### Firefox

1. Baixe o arquivo `cade-meu-salario-firefox.zip`
2. Extraia o conteúdo para uma pasta no seu computador
3. Abra o Firefox e acesse `about:debugging#/runtime/this-firefox`
4. Clique em **Carregar extensão temporária...**
5. Navegue até a pasta extraída e selecione o arquivo `manifest.json`
6. Pronto! O ícone da extensão aparecerá na barra de ferramentas

> **Nota:** No Firefox, extensões carregadas dessa forma são temporárias e serão removidas ao fechar o navegador.

---

## Configuração

1. Clique no ícone da extensão na barra de ferramentas
2. Preencha:
   - **Salário mensal:** seu salário em reais (ex: 1518)
   - **Horas por semana:** quantas horas você trabalha por semana (padrão: 44)
3. Clique em **Salvar**
4. Atualize as páginas abertas para ver os preços convertidos

---

## Uso

- Navegue normalmente em sites de compras (Mercado Livre, Amazon, Magazine Luiza, etc.)
- Passe o mouse sobre qualquer preço em R$
- Uma tag laranja aparecerá mostrando o tempo de trabalho equivalente

## Privacidade

Esta extensão:

- ✅ Armazena seus dados apenas localmente no seu navegador
- ✅ Funciona 100% offline após instalada
- ❌ Não coleta nenhum dado pessoal
- ❌ Não envia informações para servidores externos
- ❌ Não rastreia sua navegação

---

## Problemas comuns

### A tag não aparece em alguns sites

Alguns sites usam estruturas complexas que podem dificultar a detecção de preços. A extensão funciona melhor em sites brasileiros de e-commerce.

---

## Tecnologias

- JavaScript vanilla
- Chrome Extension Manifest V3 (Chrome)
- Firefox Extension Manifest V2 (Firefox)
- CSS3

---

Feito para ajudar você a pensar duas vezes antes de clicar em "Comprar" 🧡
