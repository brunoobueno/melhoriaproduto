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
    
    // Verifica se estamos na página do produto (não no carrinho/dropdown)
    const isProductPage = () => {
        // Verifica se existe o container principal da página de produto
        const productPageIndicators = [
            '#product',
            '.product-container',
            '#main[itemtype*="Product"]',
            'body.product-id-',
            'body#product'
        ];
        
        return productPageIndicators.some(selector => {
            if (selector.startsWith('body.') || selector.startsWith('body#')) {
                return document.body.className.includes('product-id-') || 
                       document.body.id === 'product';
            }
            return document.querySelector(selector) !== null;
        });
    };

    // Verifica se um elemento está dentro do dropdown do carrinho
    const isInsideCartDropdown = (element) => {
        if (!element) return false;
        const cartSelectors = [
            '.blockcart',
            '.cart-preview',
            '#blockcart-modal',
            '.shopping-cart',
            '.cart-dropdown',
            '.pos-cart-content',
            '.header-cart'
        ];
        return cartSelectors.some(selector => element.closest(selector) !== null);
    };

    // Seletores comuns - APENAS para página de produto
    const SELECTORS = {
        // Seletores específicos da página de produto (não do carrinho)
        addToCart: '#product [data-button-action="add-to-cart"], .product-container [data-button-action="add-to-cart"], #main .add-to-cart',
        productActions: '#product .product-add-to-cart, .product-container .add-to-cart-or-refresh, #main .product-actions, #product .product-quantity',
        priceContainer: '#product .product-prices, .product-container .product-price, #main .current-price',
        productInfo: '#product .product-information, .product-container .product-details, #main .pb-center-column'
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
        },
        // Gera número baseado em seed do produto (consistente por sessão)
        seededRandom: (seed, min, max) => {
            const sessionKey = 'alquimia_seed_' + seed;
            let stored = sessionStorage.getItem(sessionKey);
            if (!stored) {
                stored = Math.floor(Math.random() * (max - min + 1)) + min;
                sessionStorage.setItem(sessionKey, stored);
            }
            return parseInt(stored);
        },
        // Variação suave de número (para animações)
        smoothVariation: (current, min, max, maxChange = 3) => {
            const change = Math.floor(Math.random() * (maxChange * 2 + 1)) - maxChange;
            return Math.max(min, Math.min(max, current + change));
        },
        // Anima mudança de número
        animateNumber: (element, newValue, duration = 300) => {
            if (!element) return;
            const strong = element.querySelector('strong');
            if (!strong) return;
            
            strong.style.transition = 'transform 0.2s, color 0.2s';
            strong.style.transform = 'scale(1.2)';
            strong.style.color = '#20c997';
            
            setTimeout(() => {
                strong.textContent = newValue;
                strong.style.transform = 'scale(1)';
                strong.style.color = '';
            }, 150);
        }
    };

    // Estado global para prova social (persiste durante navegação)
    const SocialState = {
        viewers: null,
        views24h: null,
        buyersToday: null,
        cartAdds: null,
        salesMonth: null,
        lastUpdate: Date.now(),
        
        init: function() {
            const productId = config.productId || window.location.pathname;
            const stored = sessionStorage.getItem('alquimia_social_' + productId);
            if (stored) {
                const data = JSON.parse(stored);
                // Só usa dados se tiverem menos de 5 minutos
                if (Date.now() - data.lastUpdate < 300000) {
                    Object.assign(this, data);
                    return;
                }
            }
            // Gera valores iniciais
            this.viewers = Utils.randomBetween(config.viewersMin, config.viewersMax);
            this.views24h = Utils.randomBetween(config.views24hMin, config.views24hMax);
            this.buyersToday = Utils.randomBetween(config.buyersTodayMin, config.buyersTodayMax);
            this.cartAdds = Utils.randomBetween(config.cartAddsMin, config.cartAddsMax);
            this.salesMonth = Utils.randomBetween(config.salesCountMin, config.salesCountMax);
            this.save();
        },
        
        save: function() {
            const productId = config.productId || window.location.pathname;
            this.lastUpdate = Date.now();
            sessionStorage.setItem('alquimia_social_' + productId, JSON.stringify(this));
        },
        
        update: function(key, min, max) {
            this[key] = Utils.smoothVariation(this[key], min, max, 2);
            this.save();
            return this[key];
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
     * 1.5. POPUP DE CARREGAMENTO
     * ============================================
     */
    function showLoadingPopup() {
        // Remove popup existente se houver
        const existing = document.getElementById('alquimia-loading-popup');
        if (existing) existing.remove();

        const spinnerColor = config.loadingSpinnerColor || config.primaryColor || '#2196f3';

        const popup = document.createElement('div');
        popup.id = 'alquimia-loading-popup';
        popup.className = 'alquimia-loading-popup';
        popup.innerHTML = `
            <div class="alquimia-loading-content">
                <div class="alquimia-loading-spinner" style="border-top-color: ${spinnerColor}"></div>
                <p class="alquimia-loading-text">${config.loadingText || 'Processando...'}</p>
            </div>
        `;
        document.body.appendChild(popup);
        
        // Anima entrada
        requestAnimationFrame(() => {
            popup.classList.add('alquimia-loading-show');
        });
        
        return popup;
    }

    function hideLoadingPopup() {
        const popup = document.getElementById('alquimia-loading-popup');
        if (popup) {
            popup.classList.remove('alquimia-loading-show');
            setTimeout(() => popup.remove(), 300);
        }
    }

    /**
     * ============================================
     * 2. FEEDBACK INSTANTÂNEO NO BOTÃO (OTIMIZADO)
     * ============================================
     */
    function initInstantFeedback() {
        if (!config.instantFeedback) return;

        const addToCartSelector = '[data-button-action="add-to-cart"], .add-to-cart, button.add-to-cart';
        let isProcessing = false;
        let originalButtonState = null;
        
        // Handler otimizado para clique
        $(document).on('click', addToCartSelector, function(e) {
            const button = $(this);
            
            // Evita clique duplo com flag mais rápida
            if (isProcessing || button.hasClass('alquimia-processing')) {
                if (config.blockDoubleClick) {
                    e.preventDefault();
                    e.stopPropagation();
                    return false;
                }
            }

            isProcessing = true;
            
            // MOSTRA POPUP DE CARREGAMENTO INSTANTÂNEO
            if (config.loadingPopupEnabled !== false) {
                showLoadingPopup();
            }
            
            // Guarda estado original ANTES de modificar
            originalButtonState = {
                html: button.html(),
                disabled: button.prop('disabled')
            };
            button.data('original-state', originalButtonState);
            
            // Estado: Adicionando (feedback IMEDIATO)
            button.addClass('alquimia-processing');
            button.html('<span class="alquimia-spinner"></span> ' + (t.adding || 'Adicionando...'));
            
            // Não desabilita o botão para não bloquear o form
            // Apenas previne visualmente
            button.css({
                'pointer-events': 'none',
                'opacity': '0.85'
            });
        });

        // Escuta o evento de sucesso do Prestashop
        if (typeof prestashop !== 'undefined') {
            prestashop.on('updateCart', function(event) {
                const button = $('[data-button-action="add-to-cart"].alquimia-processing, .add-to-cart.alquimia-processing');
                
                if (button.length === 0) {
                    isProcessing = false;
                    return;
                }

                const savedState = button.data('original-state') || originalButtonState;
                
                // Estado: Adicionado com sucesso (IMEDIATO)
                button.html('<span class="alquimia-checkmark">✓</span> ' + (t.added || 'Adicionado ✓'));
                button.addClass('alquimia-success');
                button.css({
                    'background-color': '#28a745',
                    'border-color': '#28a745',
                    'opacity': '1'
                });

                // ESCONDE POPUP DE CARREGAMENTO
                hideLoadingPopup();

                // Volta ao estado original após o tempo configurado
                const feedbackTime = config.feedbackDuration || 1500;
                setTimeout(function() {
                    button.removeClass('alquimia-processing alquimia-success');
                    if (savedState) {
                        button.html(savedState.html);
                    }
                    button.css({
                        'pointer-events': '',
                        'opacity': '',
                        'background-color': '',
                        'border-color': ''
                    });
                    isProcessing = false;
                }, feedbackTime);
            });
        }

        // Fallback: Se o evento do Prestashop não disparar em 5 segundos, restaura o botão
        $(document).on('click', addToCartSelector, function() {
            const button = $(this);
            
            setTimeout(function() {
                if (button.hasClass('alquimia-processing') && !button.hasClass('alquimia-success')) {
                    const savedState = button.data('original-state');
                    button.removeClass('alquimia-processing');
                    if (savedState) {
                        button.html(savedState.html);
                    }
                    button.css({
                        'pointer-events': '',
                        'opacity': '',
                        'background-color': '',
                        'border-color': ''
                    });
                    isProcessing = false;
                    // Esconde popup no fallback também
                    hideLoadingPopup();
                }
            }, 5000);
        });

        console.log('Alquimia UX Booster: Feedback instantâneo otimizado ativado');
    }

    /**
     * ============================================
     * 3. TIMER DE URGÊNCIA
     * ============================================
     */
    function initUrgencyTimer() {
        if (!config.timerEnabled) return;
        if (!isProductPage()) return; // Só executa na página do produto

        // Encontra o botão de adicionar ao carrinho NA PÁGINA DO PRODUTO
        const addToCartButton = document.querySelector(SELECTORS.addToCart);
        
        if (!addToCartButton || isInsideCartDropdown(addToCartButton)) {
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
        if (!isProductPage()) return; // Só executa na página do produto

        // Encontra o local para inserir (após o timer ou após o botão)
        const timerElement = document.getElementById('alquimia-urgency-timer');
        const addToCartButton = document.querySelector(SELECTORS.addToCart);
        
        const insertAfter = timerElement || 
                           (addToCartButton ? (addToCartButton.closest('.product-add-to-cart') || 
                                               addToCartButton.closest('.add-to-cart-or-refresh') ||
                                               addToCartButton.closest('.product-actions') ||
                                               addToCartButton.parentElement) : null);

        if (!insertAfter || isInsideCartDropdown(insertAfter)) {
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
     * 5. PROVA SOCIAL EXPANDIDA (DINÂMICA)
     * ============================================
     */
    function initExpandedSocialProof() {
        if (!isProductPage()) return; // Só executa na página do produto
        
        const container = document.getElementById('alquimia-viewers-counter') || 
                         document.querySelector(SELECTORS.productActions);
        if (!container || isInsideCartDropdown(container)) return;

        // Inicializa estado
        SocialState.init();

        // Container principal de prova social
        let socialProofContainer = document.getElementById('alquimia-social-proof');
        if (!socialProofContainer) {
            socialProofContainer = document.createElement('div');
            socialProofContainer.id = 'alquimia-social-proof';
            socialProofContainer.className = 'alquimia-social-proof';
            container.insertAdjacentElement('afterend', socialProofContainer);
        }

        // Visualizações 24h (atualiza a cada 60s)
        if (config.views24hEnabled) {
            const views24hEl = document.createElement('div');
            views24hEl.className = 'alquimia-stat alquimia-views-24h';
            views24hEl.id = 'alquimia-views-24h';
            views24hEl.innerHTML = `<span class="alquimia-stat-icon">📊</span> <strong>${SocialState.views24h}</strong> ${t.views24h || 'visualizações nas últimas 24h'}`;
            socialProofContainer.appendChild(views24hEl);
            
            // Atualiza dinamicamente
            setInterval(() => {
                const newValue = SocialState.update('views24h', config.views24hMin, config.views24hMax);
                Utils.animateNumber(views24hEl, newValue);
            }, 60000); // A cada 1 minuto
        }

        // Compradores hoje (atualiza a cada 90s)
        if (config.buyersTodayEnabled) {
            const buyersEl = document.createElement('div');
            buyersEl.className = 'alquimia-stat alquimia-buyers-today';
            buyersEl.id = 'alquimia-buyers-today';
            buyersEl.innerHTML = `<span class="alquimia-stat-icon">🛒</span> <strong>${SocialState.buyersToday}</strong> ${t.buyersToday || 'pessoas compraram hoje'}`;
            socialProofContainer.appendChild(buyersEl);
            
            // Atualiza dinamicamente
            setInterval(() => {
                const newValue = SocialState.update('buyersToday', config.buyersTodayMin, config.buyersTodayMax);
                Utils.animateNumber(buyersEl, newValue);
            }, 90000); // A cada 1.5 minutos
        }

        // Adições ao carrinho (atualiza a cada 45s)
        if (config.cartAddsEnabled) {
            const cartAddsEl = document.createElement('div');
            cartAddsEl.className = 'alquimia-stat alquimia-cart-adds';
            cartAddsEl.id = 'alquimia-cart-adds';
            cartAddsEl.innerHTML = `<span class="alquimia-stat-icon">🔥</span> <strong>${SocialState.cartAdds}</strong> ${t.cartAdds || 'pessoas adicionaram ao carrinho'}`;
            socialProofContainer.appendChild(cartAddsEl);
            
            // Atualiza dinamicamente
            setInterval(() => {
                const newValue = SocialState.update('cartAdds', config.cartAddsMin, config.cartAddsMax);
                Utils.animateNumber(cartAddsEl, newValue);
            }, 45000); // A cada 45 segundos
        }
        
        console.log('Alquimia UX Booster: Prova social dinâmica ativada');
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
     * 6.5. NOTIFICAÇÕES DE COMPRA EM TEMPO REAL
     * ============================================
     */
    function initPurchaseNotifications() {
        if (!config.purchaseNotifEnabled) return;

        const names = (config.fakeReviewsNames || '').split(',').map(n => n.trim()).filter(n => n);
        const cities = (config.fakeReviewsCities || '').split(',').map(c => c.trim()).filter(c => c);
        
        if (names.length === 0 || cities.length === 0) return;

        // Tipos de notificação para variar
        const notifTypes = [
            { icon: '🛒', action: 'acabou de comprar' },
            { icon: '📦', action: 'fez um pedido' },
            { icon: '✅', action: 'comprou este produto' },
            { icon: '🎉', action: 'garantiu o seu' }
        ];

        function showPurchaseNotification() {
            const name = names[Utils.randomBetween(0, names.length - 1)];
            const city = cities[Utils.randomBetween(0, cities.length - 1)];
            const minutes = Utils.randomBetween(1, 15);
            const notifType = notifTypes[Utils.randomBetween(0, notifTypes.length - 1)];

            // Remove notificação anterior se existir
            const existing = document.querySelector('.alquimia-purchase-notification');
            if (existing) {
                existing.classList.remove('alquimia-notification-show');
                setTimeout(() => existing.remove(), 300);
            }

            const notification = document.createElement('div');
            notification.className = 'alquimia-purchase-notification alquimia-notification';
            notification.innerHTML = `
                <div class="alquimia-notification-content">
                    <span class="alquimia-notification-icon">${notifType.icon}</span>
                    <span class="alquimia-notification-text">
                        <strong>${name}</strong> de ${city}<br>
                        <small>${notifType.action} há ${minutes} min</small>
                    </span>
                </div>
                <button class="alquimia-notification-close">&times;</button>
            `;

            document.body.appendChild(notification);

            // Anima entrada com pequeno delay
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    notification.classList.add('alquimia-notification-show');
                });
            });

            // Fecha ao clicar
            notification.querySelector('.alquimia-notification-close').addEventListener('click', () => {
                notification.classList.remove('alquimia-notification-show');
                setTimeout(() => notification.remove(), 300);
            });

            // Auto-fecha após 4 segundos
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.classList.remove('alquimia-notification-show');
                    setTimeout(() => notification.remove(), 300);
                }
            }, 4000);
        }

        // Primeira notificação após 12 segundos (após a de avaliação)
        setTimeout(showPurchaseNotification, 12000);
        
        // Notificações periódicas (alternando com avaliações)
        setInterval(showPurchaseNotification, (config.purchaseNotifInterval || 60) * 1000);
        
        console.log('Alquimia UX Booster: Notificações de compra ativadas');
    }

    /**
     * ============================================
     * 7. URGÊNCIA EXPANDIDA
     * ============================================
     */
    function initExpandedUrgency() {
        if (!isProductPage()) return; // Só executa na página do produto
        
        const actionsContainer = document.querySelector(SELECTORS.productActions);
        if (!actionsContainer || isInsideCartDropdown(actionsContainer)) return;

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

        // Container de Badges (para organizar lado a lado no desktop)
        const priceContainer = document.querySelector(SELECTORS.priceContainer);
        if (priceContainer) {
            let badgesContainer = document.querySelector('.alquimia-badges-container');
            if (!badgesContainer) {
                badgesContainer = document.createElement('div');
                badgesContainer.className = 'alquimia-badges-container';
                priceContainer.insertAdjacentElement('beforebegin', badgesContainer);
            }
            
            // Badge Mais Vendido
            if (config.bestsellerBadge) {
                const badge = document.createElement('span');
                badge.className = 'alquimia-badge alquimia-badge-bestseller';
                badge.innerHTML = `🏆 ${t.bestseller || 'Mais Vendido'}`;
                badgesContainer.appendChild(badge);
            }
            
            // Badge Melhor Custo-Benefício (movido para cá)
            if (config.bestValueBadge) {
                const badge = document.createElement('span');
                badge.className = 'alquimia-badge alquimia-badge-value';
                badge.innerHTML = `💎 ${t.bestValue || 'Melhor Custo-Benefício'}`;
                badgesContainer.appendChild(badge);
            }
            
            // Badge Entrega Estimada
            if (config.deliveryBadgeEnabled) {
                const badge = document.createElement('span');
                badge.className = 'alquimia-badge alquimia-badge-delivery';
                badge.innerHTML = `🚚 ${config.deliveryText || 'Entrega Estimada: 2 a 4 dias úteis'}`;
                badgesContainer.appendChild(badge);
            }
            
            // Badge Local de Envio
            if (config.shippingFromEnabled) {
                const badge = document.createElement('span');
                badge.className = 'alquimia-badge alquimia-badge-shipping';
                badge.innerHTML = `📦 ${config.shippingFromText || 'Enviamos de São Paulo - SP'}`;
                badgesContainer.appendChild(badge);
            }
        }
    }

    /**
     * ============================================
     * 8. INCENTIVOS (DESCONTO & CUPOM)
     * ============================================
     */
    function initIncentives() {
        if (!isProductPage()) return; // Só executa na página do produto
        
        const actionsContainer = document.querySelector(SELECTORS.productActions);
        if (!actionsContainer || isInsideCartDropdown(actionsContainer)) return;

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

        // Cupom automático com porcentagem configurável
        if (config.couponDisplayEnabled && config.couponCode) {
            const couponContainer = document.createElement('div');
            couponContainer.className = 'alquimia-coupon';
            
            const couponPercent = config.couponPercent || 10;
            const couponText = (config.couponText || '🏷️ Use o cupom {code} e ganhe {percent}% de desconto!')
                .replace('{code}', `<code class="alquimia-coupon-code">${config.couponCode}</code>`)
                .replace('{percent}', couponPercent);
            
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
        if (!isProductPage()) return; // Só executa na página do produto

        const actionsContainer = document.querySelector(SELECTORS.productActions);
        if (isInsideCartDropdown(actionsContainer)) return;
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
        if (!isProductPage()) return; // Só executa na página do produto
        
        const priceContainer = document.querySelector(SELECTORS.priceContainer);
        if (!priceContainer || isInsideCartDropdown(priceContainer)) return;

        // Preço Âncora (+60% do preço atual, riscado acima do preço)
        if (config.anchorPriceEnabled && config.productPrice > 0) {
            // Calcula preço âncora: preço atual + 60%
            const anchorMultiplier = config.anchorPricePercent ? (1 + config.anchorPricePercent / 100) : 1.6;
            const anchorPrice = config.productPrice * anchorMultiplier;
            
            // Cria elemento do preço âncora
            const anchorEl = document.createElement('div');
            anchorEl.className = 'alquimia-anchor-price';
            anchorEl.innerHTML = `
                <span class="alquimia-anchor-label">${t.anchorLabel || 'De:'}</span>
                <span class="alquimia-anchor-value">${Utils.formatCurrency(anchorPrice)}</span>
            `;
            
            // Insere ANTES do container de preço (acima do preço atual)
            priceContainer.insertAdjacentElement('beforebegin', anchorEl);
        }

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
        
        // Badge Melhor Custo-Benefício agora é inserido no container de badges (initExpandedUrgency)
    }

    /**
     * ============================================
     * 11. STICKY ADD TO CART
     * ============================================
     */
    function initStickyCart() {
        if (!config.stickyCart) return;
        if (!isProductPage()) return; // Só executa na página do produto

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
        if (!isProductPage()) return; // Só executa na página do produto

        const addToCartBtn = document.querySelector(SELECTORS.addToCart);
        if (!addToCartBtn || isInsideCartDropdown(addToCartBtn)) return;

        const buyNowBtn = document.createElement('button');
        buyNowBtn.className = 'alquimia-buy-now-btn';
        buyNowBtn.type = 'button';
        buyNowBtn.innerHTML = `${t.buyNow || 'Comprar Agora'}`;
        
        // Aplica cores personalizadas se configuradas
        if (config.buyNowBgColor) {
            buyNowBtn.style.background = config.buyNowBgColor;
        }
        if (config.buyNowTextColor) {
            buyNowBtn.style.color = config.buyNowTextColor;
        }
        
        buyNowBtn.addEventListener('click', () => {
            // Mostra popup de carregamento IMEDIATAMENTE
            if (config.loadingPopupEnabled !== false) {
                showLoadingPopup();
            }
            
            // Feedback visual no botão
            buyNowBtn.innerHTML = '<span class="alquimia-spinner"></span> Processando...';
            buyNowBtn.style.pointerEvents = 'none';
            buyNowBtn.style.opacity = '0.85';
            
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
                }, 1500);
            }
        });

        // No mobile, insere ANTES do botão Adicionar
        // No desktop, insere DEPOIS
        const isMobile = window.innerWidth <= 768;
        
        if (isMobile) {
            // Cria container flex para controlar ordem no mobile
            const btnContainer = addToCartBtn.parentElement;
            if (btnContainer) {
                // Adiciona classe para flexbox
                btnContainer.classList.add('alquimia-btn-container');
                // Insere antes do botão Adicionar
                addToCartBtn.insertAdjacentElement('beforebegin', buyNowBtn);
            } else {
                addToCartBtn.insertAdjacentElement('beforebegin', buyNowBtn);
            }
        } else {
            addToCartBtn.insertAdjacentElement('afterend', buyNowBtn);
        }
    }

    /**
     * ============================================
     * 13. BOTÃO WHATSAPP
     * ============================================
     */
    function initWhatsAppButton() {
        if (!config.whatsappEnabled || !config.whatsappNumber) return;
        if (!isProductPage()) return; // Só executa na página do produto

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
        if (!isProductPage()) return; // Só executa na página do produto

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
        // Usa requestIdleCallback para não bloquear a thread principal
        const initFunctions = function() {
            // Carrinho & Popup (prioridade alta - afeta UX imediato)
            initBlockPopup();
            initInstantFeedback();
            initButtonAnimation();
            
            // Urgência (prioridade alta - visível imediatamente)
            initUrgencyTimer();
            initExpandedUrgency();
            
            // Prova Social (prioridade média)
            initViewersCounter();
            initExpandedSocialProof();
            
            // Incentivos e Confiança
            initIncentives();
            initTrustBar();
            initPerceivedValue();
            
            // Botões extras (prioridade baixa - aparecem com scroll)
            initStickyCart();
            initBuyNowButton();
            initScrollToBuy();
            initMiniCart();
            
            // Notificações (delay maior - não urgente)
            setTimeout(() => {
                initFakeReviews();
                initPurchaseNotifications();
            }, 3000);
            
            // Extras
            initWhatsAppButton();
            
            console.log('Alquimia UX Booster v2.1: Módulo inicializado com sucesso');
        };

        // Pequeno delay para garantir que outros scripts carregaram
        // Usa requestIdleCallback se disponível para melhor performance
        if ('requestIdleCallback' in window) {
            requestIdleCallback(() => initFunctions(), { timeout: 500 });
        } else {
            setTimeout(initFunctions, 100);
        }
    }

    // Inicia o módulo
    init();

})();
