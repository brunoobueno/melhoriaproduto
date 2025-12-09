# Alquimia UX Booster v2.1 - Módulo Prestashop 1.7.8.9

Módulo completo de otimização de UX para páginas de produto, especialmente otimizado para o tema Grano1.

## 🎯 Objetivo

Resolver problemas identificados no Microsoft Clarity:
- **Dead clicks** → Feedback visual imediato
- **Saída rápida** → Timer de urgência + prova social
- **Interesse sem ação** → Gatilhos psicológicos de urgência e escassez

## ⚡ Performance

O módulo foi otimizado para **não deixar a página lenta**:
- Usa `requestIdleCallback` para não bloquear a thread principal
- Feedback do botão é **instantâneo** (sem esperar resposta do servidor)
- Notificações carregam com delay de 3s (após conteúdo principal)
- Números da prova social são armazenados em `sessionStorage` (não recalcula a cada refresh)
- Animações usam CSS transforms (GPU accelerated)

## 🚀 Funcionalidades

### 🛒 Carrinho & Botões
- **Bloqueio do popup** - Remove modal após adicionar ao carrinho
- **Mini-carrinho lateral** - Alternativa elegante ao popup
- **Feedback instantâneo** - "Adicionando..." → "Adicionado ✓" (resposta IMEDIATA)
- **Animação ao clicar** - Feedback visual de velocidade
- **Bloqueio de clique duplo** - Previne erros
- **Sticky Add to Cart** - Botão fixo ao rolar (mobile + desktop)
- **Botão "Comprar Agora"** - Pula carrinho, vai direto ao checkout
- **Botão duplicado** - Exibe no final da descrição
- **Scroll-to-buy** - Botão flutuante para rolar até compra

### ⏰ Urgência (Scarcity & FOMO)
- **Timer regressivo** - Contagem de 5 min (configurável)
- **Alerta de estoque baixo** - "⚠️ Apenas X unidades!"
- **Barra de urgência** - "⚡ Oferta ativa enquanto durar!"
- **Contador de vendas** - "X vendidos este mês"
- **Badge "Mais Vendido"** - Automático baseado em visualizações

### 👥 Prova Social (DINÂMICA!)
- **Pessoas vendo agora** - "👀 X pessoas estão vendo" (atualiza a cada 30s)
- **Visualizações 24h** - "📊 X visualizações" (atualiza a cada 60s com animação)
- **Compradores hoje** - "🛒 X pessoas compraram" (atualiza a cada 90s com animação)
- **Adições ao carrinho** - "🔥 X pessoas adicionaram" (atualiza a cada 45s com animação)
- **Notificações de avaliações** - "⭐ João de SP avaliou 5 estrelas há 7 min"
- **Notificações de compra** - "🛒 Maria de RJ acabou de comprar há 3 min" (NOVO!)

> Os números mudam automaticamente com animação suave, criando sensação de atividade real!

### 🎁 Incentivos
- **Desconto por tempo** - "Ganhe 7% OFF nos próximos 3 min!"
- **Cupom automático** - Exibe cupom com botão de copiar

### 🛡️ Confiança
- **Barra de confiança** - Selos de garantia, nota fiscal, compra segura
- **Empresa responsável** - "Vendido por Alquimia Indústria"

### 💰 Valor Percebido
- **Preço âncora** - Destaca preço antigo riscado
- **Economia** - "Você economiza R$ X (Y%)"
- **Custo por uso** - "Apenas R$ 0,50 por lavagem"
- **Badge "Melhor Custo-Benefício"**

### ⚙️ Extras
- **Botão WhatsApp** - Fixo na página do produto
- **Compatível com analytics** - GA4, Clarity, Pixel, Ads

## Instalação

### Método 1: Via Back Office
1. Compacte a pasta `alquimiauxbooster` em um arquivo ZIP
2. Acesse: **Módulos → Gerenciador de Módulos → Enviar um módulo**
3. Selecione o arquivo ZIP
4. Clique em **Configurar** para ajustar as opções

### Método 2: Via FTP
1. Copie a pasta `alquimiauxbooster` para `/modules/` do seu Prestashop
2. Acesse: **Módulos → Gerenciador de Módulos**
3. Busque por "Alquimia UX Booster"
4. Clique em **Instalar** e depois **Configurar**

## Configuração

Acesse: **Módulos → Alquimia UX Booster → Configurar**

O painel possui **7 abas** organizadas por categoria:

### 🛒 Aba Carrinho & Botões
| Opção | Descrição | Padrão |
|-------|-----------|--------|
| Bloquear popup | Remove modal do carrinho | ✅ Sim |
| Mini-carrinho lateral | Painel deslizante | ❌ Não |
| Feedback instantâneo | Muda texto do botão | ✅ Sim |
| Duração feedback (ms) | Tempo do "Adicionado ✓" | 2000 |
| Animação ao clicar | Efeito pulse no botão | ✅ Sim |
| Bloquear clique duplo | Previne múltiplos cliques | ✅ Sim |
| Sticky Add to Cart | Botão fixo ao rolar | ✅ Sim |
| Botão "Comprar Agora" | Pula carrinho | ❌ Não |
| Duplicar botão | No final da descrição | ❌ Não |
| Scroll-to-buy | Botão flutuante | ❌ Não |

### ⏰ Aba Urgência
| Opção | Descrição | Padrão |
|-------|-----------|--------|
| Timer de urgência | Contador regressivo | ✅ Sim |
| Tempo (minutos) | Duração da contagem | 5 |
| Cor do texto | Cor do timer | #e74c3c |
| Cor de fundo | Background do timer | #fff3cd |
| Estilo | Badge/Barra/Texto | Badge |
| Alerta estoque baixo | "Apenas X unidades" | ✅ Sim |
| Limite estoque | Quando exibir alerta | 10 |
| Barra de urgência | Mensagem fixa | ✅ Sim |
| Vendas do mês | Contador fake | ✅ Sim |
| Badge Mais Vendido | Automático | ✅ Sim |

### 👥 Aba Prova Social
| Opção | Descrição | Padrão |
|-------|-----------|--------|
| Pessoas vendo agora | Contador em tempo real (dinâmico) | ✅ Sim |
| Mín/Máx visualizações | Faixa do número | 5-29 |
| Intervalo (seg) | Frequência de update | 30 |
| Visualizações 24h | Contador diário (atualiza a cada 60s) | ✅ Sim |
| Compradores hoje | "X compraram hoje" (atualiza a cada 90s) | ✅ Sim |
| Adições ao carrinho | "X adicionaram" (atualiza a cada 45s) | ✅ Sim |
| Notificações avaliações | Toast de reviews com nomes variados | ✅ Sim |
| **Notificações de compra** | Toast "João de SP acabou de comprar" | ✅ Sim |
| Intervalo notif. compra | Tempo entre notificações | 60s |
| Nomes/Cidades | Lista para notificações | Configurável |

> **🔄 Dinâmico:** Os números mudam automaticamente com animação suave, sem precisar atualizar a página!

### 🎁 Aba Incentivos
| Opção | Descrição | Padrão |
|-------|-----------|--------|
| Desconto por tempo | "X% OFF em Y min" | ❌ Não |
| Porcentagem | Valor do desconto | 7% |
| Tempo (minutos) | Duração da oferta | 3 |
| Exibir cupom | Mostra código | ❌ Não |
| Código do cupom | Código exato cadastrado no PrestaShop | - |
| **Porcentagem do cupom** | Desconto real que o cupom oferece | 10% |

> **💡 Cupom Real:** Configure o código e porcentagem do cupom que você já cadastrou no PrestaShop. O cliente pode copiar e usar!

### 🛡️ Aba Confiança
| Opção | Descrição | Padrão |
|-------|-----------|--------|
| Barra de confiança | Selos visuais | ✅ Sim |
| Selo Garantia | ✅ Garantia | ✅ Sim |
| Selo Nota Fiscal | 📄 Nota Fiscal | ✅ Sim |
| Selo Compra Segura | 🔒 Compra Segura | ✅ Sim |
| Selo Original | 🏷️ Produto Original | ✅ Sim |
| Empresa responsável | Nome da empresa | ✅ Sim |
| Nome da empresa | Texto exibido | Alquimia Indústria |

### 💰 Aba Valor Percebido
| Opção | Descrição | Padrão |
|-------|-----------|--------|
| Preço âncora | Destaca preço antigo | ❌ Não |
| Mostrar economia | "Você economiza R$X" | ✅ Sim |
| Custo por uso | "R$ X por lavagem" | ❌ Não |
| Unidade de uso | lavagem/ml/aplicação | lavagem |
| Quantidade de usos | Rendimento do produto | 100 |
| Badge Melhor Custo | Selo especial | ❌ Não |

### ⚙️ Aba Extras
| Opção | Descrição | Padrão |
|-------|-----------|--------|
| Botão WhatsApp | Flutuante na página | ❌ Não |
| Número WhatsApp | Com código país | - |
| Mensagem padrão | Use {product} | Configurável |

## Compatibilidade

- **Prestashop**: 1.7.0.0 - 1.7.99.99
- **Temas**: Classic, Grano1, Grano2, Grano3, Grano4, Warehouse e outros
- **Navegadores**: Chrome, Firefox, Safari, Edge (versões modernas)
- **Dispositivos**: Desktop e Mobile

## Características Técnicas

- **Não modifica arquivos do tema** - Injeção via JavaScript
- **Não requer overrides de TPL** - Funciona com qualquer tema
- **Compatível com GA4, Clarity, Pixel, Ads** - Não interfere com tracking
- **Hooks utilizados**:
  - `displayHeader` - Carrega CSS e JS
  - `displayProductAdditionalInfo` - Ponto de injeção
  - `displayFooterProduct` - Botão duplicado
  - `actionFrontControllerSetMedia` - Backup para media

## Estrutura do Módulo

```
alquimiauxbooster/
├── alquimiauxbooster.php    # Classe principal (1150+ linhas)
├── config.xml               # Configuração do módulo
├── index.php                # Segurança
├── logo.png                 # Ícone do módulo (substituir por PNG 32x32)
├── translations/
│   ├── pt.php               # Traduções PT-BR
│   └── index.php
└── views/
    ├── css/
    │   ├── alquimiauxbooster.css  # Estilos (1000+ linhas)
    │   └── index.php
    ├── js/
    │   ├── alquimiauxbooster.js   # Lógica frontend (990+ linhas)
    │   └── index.php
    └── index.php
```

## Solução de Problemas

### O popup ainda aparece
1. Limpe o cache do Prestashop: **Parâmetros Avançados → Desempenho → Limpar cache**
2. Limpe o cache do navegador (Ctrl+Shift+R)
3. Verifique se o módulo está ativo
4. Verifique se a opção "Bloquear popup" está ativada

### Timer/elementos não aparecem
1. Verifique se está na página de produto
2. Confirme que as opções estão ativadas nas configurações
3. Inspecione o console do navegador (F12) por erros
4. Verifique se o tema usa os seletores padrão do Prestashop

### Botão não muda de estado
1. Verifique se o botão tem o atributo `data-button-action="add-to-cart"`
2. Confirme que jQuery está carregado antes do módulo
3. Verifique conflitos com outros módulos de carrinho

### Sticky bar não aparece
1. Role a página para baixo até o botão original sair da tela
2. Verifique se a opção está ativada
3. Verifique z-index conflitante com outros elementos

### WhatsApp não funciona
1. Verifique se o número está no formato correto: `5511999999999`
2. Não use espaços, traços ou parênteses no número

## Métricas Esperadas

Baseado em dados de mercado e análise do Clarity:

| Funcionalidade | Impacto Esperado |
|----------------|------------------|
| Remoção do modal | +15-25% conversão |
| Feedback instantâneo | -50% dead clicks |
| Timer de urgência | +10-15% urgência |
| Prova social | +10-20% engajamento |
| Sticky cart | +5-10% conversão mobile |
| Barra de confiança | +5-10% confiança |

## Segurança

- Todos os dados são gerados localmente (client-side)
- Nenhuma informação é enviada para servidores externos
- Contadores são "fake" (gatilhos psicológicos), não dados reais
- Compatível com LGPD (não coleta dados pessoais)

## Atualizações Futuras

- [ ] Integração com Frenet para cálculo de frete
- [ ] Heatmap interno de cliques
- [ ] Logger de performance do AJAX
- [ ] Recomendações de produtos
- [ ] A/B testing integrado

## Suporte

Para dúvidas ou problemas, entre em contato com Alquimia Dev.

## Licença

MIT License - Uso livre para projetos comerciais e pessoais.

---

**Versão**: 2.0.0  
**Autor**: Alquimia Dev  
**Compatibilidade**: Prestashop 1.7.x  
**Tema testado**: Grano1 (POSThemes)
