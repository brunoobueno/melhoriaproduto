/**
 * Alquimia UX Booster - Frontend JavaScript v2.0
 * 
 * Módulo completo de otimização de UX para páginas de produto
 * Compatível com tema Grano1 e outros temas Prestashop 1.7
 * 
 * @author Alquimia Dev
 * @version 2.0.0
 */

(function() {
    'use strict';

    // Verifica se as configurações estão disponíveis
    if (typeof alquimiaUxBooster === 'undefined') {
        console.warn('Alquimia UX Booster: Configurações não encontradas');
        return;
    }

    const config = alquimiaUxBooster;
    const t = config.translations || {};
    
    // Seletores comuns
    const SELECTORS = {
        addToCart: '[data-button-action="add-to-cart"], .add-to-cart, button.add-to-cart',
        productActions: '.product-add-to-cart, .add-to-cart-or-refresh, .product-actions, .product-quantity',
        priceContainer: '.product-prices, .product-price, .current-price',
        productInfo: '.product-information, .product-details, .pb-center-column'
    };

    // Utilitários
    const Utils = {
        randomBetween: (min, max) => Math.floor(Math.random() * (max - min + 1)) + min,
        formatCurrency: (value) => 'R$ ' + value.toFixed(2).replace('.', ','),
        debounce: (func, wait) => {
            let timeout;
            return function executedFunction(...args) {
                const later = () => { clearTimeout(timeout); func(...args); };
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
            };
        }
    };

    /**
     * ============================================
     * 1. BLOQUEIO DO POPUP/MODAL DO CARRINHO
     * ============================================
     */
    function initBlockPopup() {
        if (!config.blockPopup) return;

        // Intercepta o evento de adição ao carrinho do Prestashop
        // O Prestashop 1.7 usa prestashop.on('updateCart') para disparar o modal
        
        // Método 1: Sobrescreve a função que abre o modal
        if (typeof prestashop !== 'undefined') {
            // Guarda referência original
            const originalOn = prestashop.on;
            
            prestashop.on = function(eventName, callback) {
                // Bloqueia eventos relacionados ao modal do carrinho
                if (eventName === 'updateCart') {
                    // Cria wrapper que filtra a abertura de modal
                    const wrappedCallback = function(event) {
                        // Previne a abertura do modal
                        if (event && event.resp && event.resp.modal) {
                            event.resp.modal = null;
                        }
                        // Ainda executa o callback original para atualizar o carrinho
                        return callback.apply(this, arguments);
                    };
                    return originalOn.call(this, eventName, wrappedCallback);
                }
                return originalOn.apply(this, arguments);
            };
        }

        // Método 2: Intercepta e bloqueia modais Bootstrap
        $(document).on('show.bs.modal', function(e) {
            const modal = $(e.target);
            // Verifica se é o modal do carrinho
            if (modal.attr('id') === 'blockcart-modal' || 
                modal.hasClass('blockcart-modal') ||
                modal.find('.cart-content').length > 0 ||
                modal.find('[data-dismiss="modal"]').closest('.modal').find('.cart').length > 0) {
                e.preventDefault();
                e.stopPropagation();
                modal.modal('hide');
                return false;
            }
        });

        // Método 3: Remove o modal do DOM quando criado
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                mutation.addedNodes.forEach(function(node) {
                    if (node.nodeType === 1) {
                        // Verifica se é o modal do carrinho
                        if (node.id === 'blockcart-modal' || 
                            (node.classList && node.classList.contains('modal') && 
                             (node.querySelector('.cart-content') || node.querySelector('.blockcart-modal')))) {
                            node.remove();
                        }
                        // Também remove overlays/backdrops
                        if (node.classList && node.classList.contains('modal-backdrop')) {
                            // Verifica se há modal de carrinho aberto
                            const cartModal = document.getElementById('blockcart-modal');
                            if (cartModal && cartModal.classList.contains('show')) {
                                node.remove();
                            }
                        }
                    }
                });
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        // Método 4: Sobrescreve função específica do tema Grano/POSThemes
        if (typeof posthemes !== 'undefined' && posthemes.cart) {
            const originalShowModal = posthemes.cart.showModal;
            posthemes.cart.showModal = function() {
                // Não faz nada - bloqueia o modal
                return false;
            };
        }

        // Método 5: Intercepta AJAX para remover resposta de modal
        $(document).ajaxComplete(function(event, xhr, settings) {
            if (settings.url && settings.url.indexOf('cart') !== -1) {
                try {
                    const response = JSON.parse(xhr.responseText);
                    if (response && response.modal) {
                        response.modal = null;
                    }
                } catch (e) {
                    // Ignora erros de parse
                }
            }
        });

        // Método 6: CSS para esconder modal caso ainda apareça
        const style = document.createElement('style');
        style.textContent = `
            #blockcart-modal,
            .blockcart-modal,
            .modal[aria-labelledby="myModalLabel"] .cart-content,
            body.modal-open .modal-backdrop + .modal .cart-content {
                display: none !important;
                visibility: hidden !important;
                opacity: 0 !important;
                pointer-events: none !important;
            }
        `;
        document.head.appendChild(style);

        console.log('Alquimia UX Booster: Bloqueio de popup ativado');
    }

    /**
     * ============================================
     * 2. FEEDBACK INSTANTÂNEO NO BOTÃO
     * ============================================
     */
    function initInstantFeedback() {
        if (!config.instantFeedback) return;

        const addToCartSelector = '[data-button-action="add-to-cart"], .add-to-cart, button.add-to-cart';
        
        $(document).on('click', addToCartSelector, function(e) {
            const button = $(this);
            
            // Evita clique duplo
            if (button.hasClass('alquimia-processing')) {
                e.preventDefault();
                e.stopPropagation();
                return false;
            }

            // Guarda texto original
            const originalText = button.text().trim();
            const originalHtml = button.html();
            
            // Estado: Adicionando
            button.addClass('alquimia-processing');
            button.prop('disabled', true);
            button.html('<span class="alquimia-spinner"></span> ' + config.translations.adding);
            button.css({
                'pointer-events': 'none',
                'opacity': '0.8'
            });
        });

        // Escuta o evento de sucesso do Prestashop
        if (typeof prestashop !== 'undefined') {
            prestashop.on('updateCart', function(event) {
                const button = $('[data-button-action="add-to-cart"].alquimia-processing, .add-to-cart.alquimia-processing');
                
                if (button.length === 0) return;

                // Guarda o HTML original antes de mudar
                const originalHtml = button.data('original-html') || button.html().replace(config.translations.adding, config.translations.addToCart).replace('<span class="alquimia-spinner"></span> ', '');
                
                // Estado: Adicionado com sucesso
                button.html('<span class="alquimia-checkmark">✓</span> ' + config.translations.added);
                button.addClass('alquimia-success');
                button.css({
                    'background-color': '#28a745',
                    'border-color': '#28a745'
                });

                // Volta ao estado original após o tempo configurado
                setTimeout(function() {
                    button.removeClass('alquimia-processing alquimia-success');
                    button.prop('disabled', false);
                    button.html(originalHtml);
                    button.css({
                        'pointer-events': '',
                        'opacity': '',
                        'background-color': '',
                        'border-color': ''
                    });
                }, config.feedbackDuration);
            });
        }

        // Fallback: Se o evento do Prestashop não disparar em 5 segundos, restaura o botão
        $(document).on('click', addToCartSelector, function() {
            const button = $(this);
            const originalHtml = button.html();
            button.data('original-html', originalHtml);
            
            setTimeout(function() {
                if (button.hasClass('alquimia-processing')) {
                    button.removeClass('alquimia-processing alquimia-success');
                    button.prop('disabled', false);
                    button.html(button.data('original-html') || config.translations.addToCart);
                    button.css({
                        'pointer-events': '',
                        'opacity': '',
                        'background-color': '',
                        'border-color': ''
                    });
                }
            }, 5000);
        });

        console.log('Alquimia UX Booster: Feedback instantâneo ativado');
    }

    /**
     * ============================================
     * 3. TIMER DE URGÊNCIA
     * ============================================
     */
    function initUrgencyTimer() {
        if (!config.timerEnabled) return;

        // Encontra o botão de adicionar ao carrinho
        const addToCartButton = document.querySelector('[data-button-action="add-to-cart"], .add-to-cart, button.add-to-cart');
        
        if (!addToCartButton) {
            console.warn('Alquimia UX Booster: Botão de adicionar ao carrinho não encontrado');
            return;
        }

        // Cria o elemento do timer
        const timerContainer = document.createElement('div');
        timerContainer.className = 'alquimia-timer alquimia-timer-' + config.timerStyle;
        timerContainer.id = 'alquimia-urgency-timer';
        
        // Aplica estilos inline baseados na configuração
        timerContainer.style.color = config.timerColor;
        timerContainer.style.backgroundColor = config.timerBgColor;

        // Estrutura do timer
        timerContainer.innerHTML = `
            <span class="alquimia-timer-text">${config.timerText}</span>
            <span class="alquimia-timer-countdown" id="alquimia-countdown">00:00</span>
        `;

        // Insere após o botão de compra
        const buttonParent = addToCartButton.closest('.product-add-to-cart') || 
                            addToCartButton.closest('.add-to-cart-or-refresh') ||
                            addToCartButton.closest('.product-actions') ||
                            addToCartButton.parentElement;
        
        if (buttonParent) {
            buttonParent.insertAdjacentElement('afterend', timerContainer);
        } else {
            addToCartButton.insertAdjacentElement('afterend', timerContainer);
        }

        // Inicia a contagem regressiva
        let totalSeconds = config.timerMinutes * 60;
        const countdownElement = document.getElementById('alquimia-countdown');

        function updateTimer() {
            const minutes = Math.floor(totalSeconds / 60);
            const seconds = totalSeconds % 60;
            
            countdownElement.textContent = 
                String(minutes).padStart(2, '0') + ':' + 
                String(seconds).padStart(2, '0');

            if (totalSeconds > 0) {
                totalSeconds--;
            } else {
                // Reinicia o timer quando chega a zero
                totalSeconds = config.timerMinutes * 60;
            }
        }

        // Atualiza imediatamente e depois a cada segundo
        updateTimer();
        setInterval(updateTimer, 1000);

        console.log('Alquimia UX Booster: Timer de urgência ativado');
    }

    /**
     * ============================================
     * 4. CONTADOR DE VISUALIZAÇÕES (PROVA SOCIAL)
     * ============================================
     */
    function initViewersCounter() {
        if (!config.viewersEnabled) return;

        // Encontra o local para inserir (após o timer ou após o botão)
        const timerElement = document.getElementById('alquimia-urgency-timer');
        const addToCartButton = document.querySelector('[data-button-action="add-to-cart"], .add-to-cart, button.add-to-cart');
        
        const insertAfter = timerElement || 
                           (addToCartButton ? (addToCartButton.closest('.product-add-to-cart') || 
                                               addToCartButton.closest('.add-to-cart-or-refresh') ||
                                               addToCartButton.closest('.product-actions') ||
                                               addToCartButton.parentElement) : null);

        if (!insertAfter) {
            console.warn('Alquimia UX Booster: Local para contador de visualizações não encontrado');
            return;
        }

        // Cria o elemento do contador
        const viewersContainer = document.createElement('div');
        viewersContainer.className = 'alquimia-viewers';
        viewersContainer.id = 'alquimia-viewers-counter';

        // Gera número inicial aleatório
        function getRandomViewers() {
            return Math.floor(Math.random() * (config.viewersMax - config.viewersMin + 1)) + config.viewersMin;
        }

        function updateViewersText(count) {
            const text = config.viewersText.replace('{count}', '<strong>' + count + '</strong>');
            viewersContainer.innerHTML = text;
        }

        // Número inicial
        let currentViewers = getRandomViewers();
        updateViewersText(currentViewers);

        // Insere no DOM
        insertAfter.insertAdjacentElement('afterend', viewersContainer);

        // Atualiza periodicamente com variação suave
        setInterval(function() {
            // Variação de -2 a +3 para parecer mais natural
            const variation = Math.floor(Math.random() * 6) - 2;
            currentViewers = Math.max(config.viewersMin, Math.min(config.viewersMax, currentViewers + variation));
            updateViewersText(currentViewers);
        }, config.viewersInterval * 1000);

        console.log('Alquimia UX Booster: Contador de visualizações ativado');
    }

    /**
     * ============================================
     * 5. PROVA SOCIAL EXPANDIDA
     * ============================================
     */
    function initExpandedSocialProof() {
        const container = document.getElementById('alquimia-viewers-counter') || 
                         document.querySelector(SELECTORS.productActions);
        if (!container) return;

        // Container principal de prova social
        let socialProofContainer = document.getElementById('alquimia-social-proof');
        if (!socialProofContainer) {
            socialProofContainer = document.createElement('div');
            socialProofContainer.id = 'alquimia-social-proof';
            socialProofContainer.className = 'alquimia-social-proof';
            container.insertAdjacentElement('afterend', socialProofContainer);
        }

        // Visualizações 24h
        if (config.views24hEnabled) {
            const views24h = Utils.randomBetween(config.views24hMin, config.views24hMax);
            const views24hEl = document.createElement('div');
            views24hEl.className = 'alquimia-stat alquimia-views-24h';
            views24hEl.innerHTML = `<span class="alquimia-stat-icon">📊</span> <strong>${views24h}</strong> ${t.views24h || 'visualizações nas últimas 24h'}`;
            socialProofContainer.appendChild(views24hEl);
        }

        // Compradores hoje
        if (config.buyersTodayEnabled) {
            const buyers = Utils.randomBetween(config.buyersTodayMin, config.buyersTodayMax);
            const buyersEl = document.createElement('div');
            buyersEl.className = 'alquimia-stat alquimia-buyers-today';
            buyersEl.innerHTML = `<span class="alquimia-stat-icon">🛒</span> <strong>${buyers}</strong> ${t.buyersToday || 'pessoas compraram hoje'}`;
            socialProofContainer.appendChild(buyersEl);
        }

        // Adições ao carrinho
        if (config.cartAddsEnabled) {
            const cartAdds = Utils.randomBetween(config.cartAddsMin, config.cartAddsMax);
            const cartAddsEl = document.createElement('div');
            cartAddsEl.className = 'alquimia-stat alquimia-cart-adds';
            cartAddsEl.innerHTML = `<span class="alquimia-stat-icon">🔥</span> <strong>${cartAdds}</strong> ${t.cartAdds || 'pessoas adicionaram ao carrinho'}`;
            socialProofContainer.appendChild(cartAddsEl);
        }
    }

    /**
     * ============================================
     * 6. NOTIFICAÇÕES DE AVALIAÇÕES FAKE
     * ============================================
     */
    function initFakeReviews() {
        if (!config.fakeReviewsEnabled) return;

        const names = (config.fakeReviewsNames || '').split(',').map(n => n.trim()).filter(n => n);
        const cities = (config.fakeReviewsCities || '').split(',').map(c => c.trim()).filter(c => c);
        
        if (names.length === 0 || cities.length === 0) return;

        function showReviewNotification() {
            const name = names[Utils.randomBetween(0, names.length - 1)];
            const city = cities[Utils.randomBetween(0, cities.length - 1)];
            const stars = Utils.randomBetween(4, 5);
            const minutes = Utils.randomBetween(1, 30);
            const starsHtml = '⭐'.repeat(stars);

            // Remove notificação anterior se existir
            const existing = document.querySelector('.alquimia-review-notification');
            if (existing) existing.remove();

            const notification = document.createElement('div');
            notification.className = 'alquimia-review-notification alquimia-notification';
            notification.innerHTML = `
                <div class="alquimia-notification-content">
                    <span class="alquimia-notification-icon">${starsHtml}</span>
                    <span class="alquimia-notification-text">
                        <strong>${name}</strong> de ${city} avaliou com ${stars} estrelas há ${minutes} min
                    </span>
                </div>
                <button class="alquimia-notification-close">&times;</button>
            `;

            document.body.appendChild(notification);

            // Anima entrada
            setTimeout(() => notification.classList.add('alquimia-notification-show'), 10);

            // Fecha ao clicar
            notification.querySelector('.alquimia-notification-close').addEventListener('click', () => {
                notification.classList.remove('alquimia-notification-show');
                setTimeout(() => notification.remove(), 300);
            });

            // Auto-fecha após 5 segundos
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.classList.remove('alquimia-notification-show');
                    setTimeout(() => notification.remove(), 300);
                }
            }, 5000);
        }

        // Primeira notificação após delay inicial
        setTimeout(showReviewNotification, 8000);
        
        // Notificações periódicas
        setInterval(showReviewNotification, (config.fakeReviewsInterval || 45) * 1000);
    }

    /**
     * ============================================
     * 7. URGÊNCIA EXPANDIDA
     * ============================================
     */
    function initExpandedUrgency() {
        const actionsContainer = document.querySelector(SELECTORS.productActions);
        if (!actionsContainer) return;

        // Alerta de estoque baixo
        if (config.stockLowEnabled && config.productStock > 0 && config.productStock <= config.stockLowThreshold) {
            const stockAlert = document.createElement('div');
            stockAlert.className = 'alquimia-stock-alert';
            const stockText = (config.stockLowText || '⚠️ Apenas {qty} unidades restantes!')
                .replace('{qty}', config.productStock);
            stockAlert.innerHTML = stockText;
            actionsContainer.insertAdjacentElement('beforebegin', stockAlert);
        }

        // Barra de urgência
        if (config.urgencyBarEnabled) {
            const urgencyBar = document.createElement('div');
            urgencyBar.className = 'alquimia-urgency-bar';
            urgencyBar.innerHTML = config.urgencyBarText || '⚡ Oferta ativa enquanto durar o estoque!';
            actionsContainer.insertAdjacentElement('beforebegin', urgencyBar);
        }

        // Contador de vendas do mês
        if (config.salesCountEnabled) {
            const sales = Utils.randomBetween(config.salesCountMin, config.salesCountMax);
            const salesEl = document.createElement('div');
            salesEl.className = 'alquimia-sales-count';
            salesEl.innerHTML = `<span class="alquimia-stat-icon">📦</span> <strong>${sales}</strong> ${t.salesMonth || 'vendidos este mês'}`;
            
            const socialProof = document.getElementById('alquimia-social-proof');
            if (socialProof) {
                socialProof.appendChild(salesEl);
            }
        }

        // Badge Mais Vendido
        if (config.bestsellerBadge) {
            const badge = document.createElement('span');
            badge.className = 'alquimia-badge alquimia-badge-bestseller';
            badge.innerHTML = `🏆 ${t.bestseller || 'Mais Vendido'}`;
            
            const priceContainer = document.querySelector(SELECTORS.priceContainer);
            if (priceContainer) {
                priceContainer.insertAdjacentElement('beforebegin', badge);
            }
        }
    }

    /**
     * ============================================
     * 8. INCENTIVOS (DESCONTO & CUPOM)
     * ============================================
     */
    function initIncentives() {
        const actionsContainer = document.querySelector(SELECTORS.productActions);
        if (!actionsContainer) return;

        // Desconto por tempo limitado
        if (config.discountTimerEnabled) {
            const discountContainer = document.createElement('div');
            discountContainer.className = 'alquimia-discount-timer';
            discountContainer.id = 'alquimia-discount-timer';
            
            let totalSeconds = (config.discountMinutes || 3) * 60;
            
            function updateDiscountTimer() {
                const minutes = Math.floor(totalSeconds / 60);
                const seconds = totalSeconds % 60;
                const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
                
                const text = (config.discountText || '🎁 Ganhe {percent}% OFF se comprar nos próximos {time}!')
                    .replace('{percent}', config.discountPercent || 7)
                    .replace('{time}', timeStr);
                
                discountContainer.innerHTML = text;
                
                if (totalSeconds > 0) {
                    totalSeconds--;
                } else {
                    totalSeconds = (config.discountMinutes || 3) * 60;
                }
            }
            
            updateDiscountTimer();
            setInterval(updateDiscountTimer, 1000);
            
            actionsContainer.insertAdjacentElement('afterend', discountContainer);
        }

        // Cupom automático
        if (config.couponDisplayEnabled && config.couponCode) {
            const couponContainer = document.createElement('div');
            couponContainer.className = 'alquimia-coupon';
            
            const couponText = (config.couponText || '🏷️ Use o cupom {code} e ganhe desconto!')
                .replace('{code}', `<code class="alquimia-coupon-code">${config.couponCode}</code>`);
            
            couponContainer.innerHTML = `
                <span class="alquimia-coupon-text">${couponText}</span>
                <button class="alquimia-coupon-copy" data-code="${config.couponCode}">
                    ${t.copyCoupon || 'Copiar'}
                </button>
            `;
            
            // Copiar cupom
            couponContainer.querySelector('.alquimia-coupon-copy').addEventListener('click', function() {
                navigator.clipboard.writeText(config.couponCode).then(() => {
                    this.textContent = t.copied || 'Copiado!';
                    this.classList.add('alquimia-copied');
                    setTimeout(() => {
                        this.textContent = t.copyCoupon || 'Copiar';
                        this.classList.remove('alquimia-copied');
                    }, 2000);
                });
            });
            
            const discountTimer = document.getElementById('alquimia-discount-timer');
            if (discountTimer) {
                discountTimer.insertAdjacentElement('afterend', couponContainer);
            } else {
                actionsContainer.insertAdjacentElement('afterend', couponContainer);
            }
        }
    }

    /**
     * ============================================
     * 9. BARRA DE CONFIANÇA
     * ============================================
     */
    function initTrustBar() {
        if (!config.trustBarEnabled) return;

        const actionsContainer = document.querySelector(SELECTORS.productActions);
        if (!actionsContainer) return;

        const trustBar = document.createElement('div');
        trustBar.className = 'alquimia-trust-bar';
        
        let badges = [];
        
        if (config.trustGuarantee) {
            badges.push(`<span class="alquimia-trust-badge"><span class="alquimia-trust-icon">✅</span> ${t.guarantee || 'Garantia'}</span>`);
        }
        if (config.trustInvoice) {
            badges.push(`<span class="alquimia-trust-badge"><span class="alquimia-trust-icon">📄</span> ${t.invoice || 'Nota Fiscal'}</span>`);
        }
        if (config.trustSecure) {
            badges.push(`<span class="alquimia-trust-badge"><span class="alquimia-trust-icon">🔒</span> ${t.secure || 'Compra Segura'}</span>`);
        }
        if (config.trustOriginal) {
            badges.push(`<span class="alquimia-trust-badge"><span class="alquimia-trust-icon">🏷️</span> ${t.original || 'Produto Original'}</span>`);
        }
        
        trustBar.innerHTML = badges.join('');
        
        // Insere após os elementos de prova social/incentivos
        const lastElement = document.querySelector('.alquimia-coupon, .alquimia-discount-timer, .alquimia-social-proof, .alquimia-viewers');
        if (lastElement) {
            lastElement.insertAdjacentElement('afterend', trustBar);
        } else {
            actionsContainer.insertAdjacentElement('afterend', trustBar);
        }

        // Empresa responsável
        if (config.companyEnabled && config.companyName) {
            const companyEl = document.createElement('div');
            companyEl.className = 'alquimia-company';
            companyEl.innerHTML = `<span class="alquimia-company-icon">🏭</span> ${t.soldBy || 'Vendido e entregue por'} <strong>${config.companyName}</strong>`;
            trustBar.insertAdjacentElement('afterend', companyEl);
        }
    }

    /**
     * ============================================
     * 10. VALOR PERCEBIDO
     * ============================================
     */
    function initPerceivedValue() {
        const priceContainer = document.querySelector(SELECTORS.priceContainer);
        if (!priceContainer) return;

        // Economia
        if (config.showSavings && config.productPriceOld > config.productPrice) {
            const savings = config.productPriceOld - config.productPrice;
            const savingsPercent = Math.round((savings / config.productPriceOld) * 100);
            
            const savingsEl = document.createElement('div');
            savingsEl.className = 'alquimia-savings';
            savingsEl.innerHTML = `<span class="alquimia-savings-icon">💰</span> ${t.savings || 'Você economiza'}: <strong>${Utils.formatCurrency(savings)}</strong> (${savingsPercent}%)`;
            priceContainer.insertAdjacentElement('afterend', savingsEl);
        }

        // Custo por uso
        if (config.costPerUseEnabled && config.costPerUseAmount > 0) {
            const costPerUse = config.productPrice / config.costPerUseAmount;
            const costPerUseEl = document.createElement('div');
            costPerUseEl.className = 'alquimia-cost-per-use';
            
            const text = (t.costPerUse || 'Apenas {cost} por {unit}')
                .replace('{cost}', Utils.formatCurrency(costPerUse))
                .replace('{unit}', config.costPerUseUnit || 'uso');
            
            costPerUseEl.innerHTML = `<span class="alquimia-cost-icon">📊</span> ${text}`;
            
            const savingsEl = document.querySelector('.alquimia-savings');
            if (savingsEl) {
                savingsEl.insertAdjacentElement('afterend', costPerUseEl);
            } else {
                priceContainer.insertAdjacentElement('afterend', costPerUseEl);
            }
        }

        // Badge Melhor Custo-Benefício
        if (config.bestValueBadge) {
            const badge = document.createElement('span');
            badge.className = 'alquimia-badge alquimia-badge-value';
            badge.innerHTML = `💎 ${t.bestValue || 'Melhor Custo-Benefício'}`;
            priceContainer.insertAdjacentElement('beforebegin', badge);
        }
    }

    /**
     * ============================================
     * 11. STICKY ADD TO CART
     * ============================================
     */
    function initStickyCart() {
        if (!config.stickyCart) return;

        const addToCartBtn = document.querySelector(SELECTORS.addToCart);
        if (!addToCartBtn) return;

        // Cria sticky bar
        const stickyBar = document.createElement('div');
        stickyBar.className = 'alquimia-sticky-bar';
        stickyBar.id = 'alquimia-sticky-bar';
        
        const productName = config.productName || document.querySelector('h1')?.textContent || 'Produto';
        const productPrice = Utils.formatCurrency(config.productPrice);
        
        stickyBar.innerHTML = `
            <div class="alquimia-sticky-content">
                <div class="alquimia-sticky-info">
                    <span class="alquimia-sticky-name">${productName}</span>
                    <span class="alquimia-sticky-price">${productPrice}</span>
                </div>
                <button class="alquimia-sticky-btn" id="alquimia-sticky-add">
                    ${t.addToCart || 'Adicionar ao Carrinho'}
                </button>
            </div>
        `;
        
        document.body.appendChild(stickyBar);

        // Clique no botão sticky
        document.getElementById('alquimia-sticky-add').addEventListener('click', () => {
            addToCartBtn.click();
        });

        // Mostra/esconde baseado no scroll
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    stickyBar.classList.remove('alquimia-sticky-show');
                } else {
                    stickyBar.classList.add('alquimia-sticky-show');
                }
            });
        }, { threshold: 0 });

        observer.observe(addToCartBtn);
    }

    /**
     * ============================================
     * 12. BOTÃO COMPRAR AGORA
     * ============================================
     */
    function initBuyNowButton() {
        if (!config.buyNowBtn) return;

        const addToCartBtn = document.querySelector(SELECTORS.addToCart);
        if (!addToCartBtn) return;

        const buyNowBtn = document.createElement('button');
        buyNowBtn.className = 'alquimia-buy-now-btn';
        buyNowBtn.type = 'button';
        buyNowBtn.innerHTML = `🚀 ${t.buyNow || 'Comprar Agora'}`;
        
        buyNowBtn.addEventListener('click', () => {
            // Adiciona ao carrinho e redireciona
            addToCartBtn.click();
            
            // Aguarda o carrinho atualizar e redireciona
            if (typeof prestashop !== 'undefined') {
                prestashop.on('updateCart', () => {
                    window.location.href = config.checkoutUrl || '/pedido';
                });
            } else {
                setTimeout(() => {
                    window.location.href = config.checkoutUrl || '/pedido';
                }, 1000);
            }
        });

        addToCartBtn.insertAdjacentElement('afterend', buyNowBtn);
    }

    /**
     * ============================================
     * 13. BOTÃO WHATSAPP
     * ============================================
     */
    function initWhatsAppButton() {
        if (!config.whatsappEnabled || !config.whatsappNumber) return;

        const message = (config.whatsappMessage || 'Olá! Tenho interesse no produto: {product}')
            .replace('{product}', config.productName || '');
        
        const whatsappUrl = `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}`;

        const whatsappBtn = document.createElement('a');
        whatsappBtn.className = 'alquimia-whatsapp-btn';
        whatsappBtn.href = whatsappUrl;
        whatsappBtn.target = '_blank';
        whatsappBtn.rel = 'noopener noreferrer';
        whatsappBtn.innerHTML = `
            <span class="alquimia-whatsapp-icon">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
            </span>
            <span class="alquimia-whatsapp-text">${t.whatsappHelp || 'Dúvidas? Fale conosco'}</span>
        `;

        document.body.appendChild(whatsappBtn);
    }

    /**
     * ============================================
     * 14. SCROLL TO BUY
     * ============================================
     */
    function initScrollToBuy() {
        if (!config.scrollToBuy) return;

        const addToCartBtn = document.querySelector(SELECTORS.addToCart);
        if (!addToCartBtn) return;

        const scrollBtn = document.createElement('button');
        scrollBtn.className = 'alquimia-scroll-to-buy';
        scrollBtn.innerHTML = `<span>🛒</span> ${t.scrollToBuy || 'Comprar'}`;
        
        scrollBtn.addEventListener('click', () => {
            addToCartBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setTimeout(() => addToCartBtn.focus(), 500);
        });

        document.body.appendChild(scrollBtn);

        // Mostra apenas quando o botão original não está visível
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                scrollBtn.style.display = entry.isIntersecting ? 'none' : 'flex';
            });
        }, { threshold: 0 });

        observer.observe(addToCartBtn);
    }

    /**
     * ============================================
     * 15. MINI CARRINHO LATERAL
     * ============================================
     */
    function initMiniCart() {
        if (!config.miniCartEnabled || !config.blockPopup) return;

        // Cria estrutura do mini carrinho
        const miniCart = document.createElement('div');
        miniCart.className = 'alquimia-mini-cart';
        miniCart.id = 'alquimia-mini-cart';
        miniCart.innerHTML = `
            <div class="alquimia-mini-cart-overlay"></div>
            <div class="alquimia-mini-cart-panel">
                <div class="alquimia-mini-cart-header">
                    <h3>🛒 Carrinho</h3>
                    <button class="alquimia-mini-cart-close">&times;</button>
                </div>
                <div class="alquimia-mini-cart-content">
                    <p class="alquimia-mini-cart-success">✓ Produto adicionado ao carrinho!</p>
                </div>
                <div class="alquimia-mini-cart-footer">
                    <a href="/carrinho" class="alquimia-mini-cart-view">Ver Carrinho</a>
                    <a href="${config.checkoutUrl || '/pedido'}" class="alquimia-mini-cart-checkout">Finalizar Compra</a>
                </div>
            </div>
        `;

        document.body.appendChild(miniCart);

        // Fecha mini carrinho
        const closeBtn = miniCart.querySelector('.alquimia-mini-cart-close');
        const overlay = miniCart.querySelector('.alquimia-mini-cart-overlay');
        
        const closeMiniCart = () => miniCart.classList.remove('alquimia-mini-cart-open');
        
        closeBtn.addEventListener('click', closeMiniCart);
        overlay.addEventListener('click', closeMiniCart);

        // Abre quando adiciona ao carrinho
        if (typeof prestashop !== 'undefined') {
            prestashop.on('updateCart', (event) => {
                if (event && event.reason && event.reason.linkAction === 'add-to-cart') {
                    miniCart.classList.add('alquimia-mini-cart-open');
                    // Auto-fecha após 5 segundos
                    setTimeout(closeMiniCart, 5000);
                }
            });
        }
    }

    /**
     * ============================================
     * 16. ANIMAÇÃO DO BOTÃO
     * ============================================
     */
    function initButtonAnimation() {
        if (!config.btnAnimation) return;

        $(document).on('click', SELECTORS.addToCart, function() {
            const btn = $(this);
            btn.addClass('alquimia-btn-pulse');
            setTimeout(() => btn.removeClass('alquimia-btn-pulse'), 300);
        });
    }

    /**
     * ============================================
     * INICIALIZAÇÃO
     * ============================================
     */
    function init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initAll);
        } else {
            initAll();
        }
    }

    function initAll() {
        // Pequeno delay para garantir que outros scripts carregaram
        setTimeout(function() {
            // Carrinho & Popup
            initBlockPopup();
            initInstantFeedback();
            initButtonAnimation();
            initMiniCart();
            
            // Botões extras
            initStickyCart();
            initBuyNowButton();
            initScrollToBuy();
            
            // Urgência
            initUrgencyTimer();
            initExpandedUrgency();
            
            // Prova Social
            initViewersCounter();
            initExpandedSocialProof();
            initFakeReviews();
            
            // Incentivos
            initIncentives();
            
            // Confiança
            initTrustBar();
            
            // Valor Percebido
            initPerceivedValue();
            
            // Extras
            initWhatsAppButton();
            
            console.log('Alquimia UX Booster v2.0: Módulo inicializado com sucesso');
        }, 100);
    }

    // Inicia o módulo
    init();

})();
