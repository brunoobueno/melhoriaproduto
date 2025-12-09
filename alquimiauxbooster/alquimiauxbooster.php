<?php
/**
 * Alquimia UX Booster
 *
 * Módulo completo de otimização de UX para páginas de produto
 * Compatível com tema Grano1 e outros temas Prestashop 1.7
 *
 * @author    Alquimia Dev
 * @copyright 2024 Alquimia Dev
 * @license   MIT
 * @version   2.0.0
 */

if (!defined('_PS_VERSION_')) {
    exit;
}

class AlquimiaUxBooster extends Module
{
    /**
     * Lista de todas as configurações do módulo
     */
    private $configKeys = [
        // Carrinho
        'ALQUIMIA_BLOCK_POPUP',
        'ALQUIMIA_INSTANT_FEEDBACK',
        'ALQUIMIA_FEEDBACK_DURATION',
        'ALQUIMIA_BTN_ANIMATION',
        'ALQUIMIA_BLOCK_DOUBLE_CLICK',
        // Sticky & Botões
        'ALQUIMIA_STICKY_CART',
        'ALQUIMIA_BUY_NOW_BTN',
        'ALQUIMIA_DUPLICATE_BTN',
        'ALQUIMIA_SCROLL_TO_BUY',
        // Popup de Carregamento
        'ALQUIMIA_LOADING_POPUP_ENABLED',
        'ALQUIMIA_LOADING_TEXT',
        'ALQUIMIA_LOADING_BG_COLOR',
        'ALQUIMIA_LOADING_SPINNER_COLOR',
        // Personalização Visual
        'ALQUIMIA_PRIMARY_COLOR',
        'ALQUIMIA_BUY_NOW_BG_COLOR',
        'ALQUIMIA_BUY_NOW_TEXT_COLOR',
        // Urgência
        'ALQUIMIA_TIMER_ENABLED',
        'ALQUIMIA_TIMER_MINUTES',
        'ALQUIMIA_TIMER_COLOR',
        'ALQUIMIA_TIMER_BG_COLOR',
        'ALQUIMIA_TIMER_STYLE',
        'ALQUIMIA_TIMER_TEXT',
        'ALQUIMIA_STOCK_LOW_ENABLED',
        'ALQUIMIA_STOCK_LOW_THRESHOLD',
        'ALQUIMIA_STOCK_LOW_TEXT',
        'ALQUIMIA_URGENCY_BAR_ENABLED',
        'ALQUIMIA_URGENCY_BAR_TEXT',
        'ALQUIMIA_SALES_COUNT_ENABLED',
        'ALQUIMIA_SALES_COUNT_MIN',
        'ALQUIMIA_SALES_COUNT_MAX',
        'ALQUIMIA_BESTSELLER_BADGE',
        'ALQUIMIA_BESTSELLER_THRESHOLD',
        // Prova Social
        'ALQUIMIA_VIEWERS_ENABLED',
        'ALQUIMIA_VIEWERS_MIN',
        'ALQUIMIA_VIEWERS_MAX',
        'ALQUIMIA_VIEWERS_INTERVAL',
        'ALQUIMIA_VIEWERS_TEXT',
        'ALQUIMIA_VIEWS_24H_ENABLED',
        'ALQUIMIA_VIEWS_24H_MIN',
        'ALQUIMIA_VIEWS_24H_MAX',
        'ALQUIMIA_BUYERS_TODAY_ENABLED',
        'ALQUIMIA_BUYERS_TODAY_MIN',
        'ALQUIMIA_BUYERS_TODAY_MAX',
        'ALQUIMIA_CART_ADDS_ENABLED',
        'ALQUIMIA_CART_ADDS_MIN',
        'ALQUIMIA_CART_ADDS_MAX',
        'ALQUIMIA_FAKE_REVIEWS_ENABLED',
        'ALQUIMIA_FAKE_REVIEWS_NAMES',
        'ALQUIMIA_FAKE_REVIEWS_CITIES',
        'ALQUIMIA_FAKE_REVIEWS_INTERVAL',
        // Notificações de Compra
        'ALQUIMIA_PURCHASE_NOTIF_ENABLED',
        'ALQUIMIA_PURCHASE_NOTIF_INTERVAL',
        // Incentivos
        'ALQUIMIA_DISCOUNT_TIMER_ENABLED',
        'ALQUIMIA_DISCOUNT_PERCENT',
        'ALQUIMIA_DISCOUNT_MINUTES',
        'ALQUIMIA_DISCOUNT_TEXT',
        'ALQUIMIA_COUPON_DISPLAY_ENABLED',
        'ALQUIMIA_COUPON_CODE',
        'ALQUIMIA_COUPON_PERCENT',
        'ALQUIMIA_COUPON_TEXT',
        // Confiança
        'ALQUIMIA_TRUST_BAR_ENABLED',
        'ALQUIMIA_TRUST_GUARANTEE',
        'ALQUIMIA_TRUST_INVOICE',
        'ALQUIMIA_TRUST_SECURE',
        'ALQUIMIA_TRUST_ORIGINAL',
        'ALQUIMIA_COMPANY_NAME',
        'ALQUIMIA_COMPANY_ENABLED',
        // Valor Percebido
        'ALQUIMIA_ANCHOR_PRICE_ENABLED',
        'ALQUIMIA_ANCHOR_PRICE_PERCENT',
        'ALQUIMIA_SHOW_SAVINGS',
        'ALQUIMIA_COST_PER_USE_ENABLED',
        'ALQUIMIA_COST_PER_USE_UNIT',
        'ALQUIMIA_COST_PER_USE_AMOUNT',
        'ALQUIMIA_BEST_VALUE_BADGE',
        // Selos de Entrega
        'ALQUIMIA_DELIVERY_BADGE_ENABLED',
        'ALQUIMIA_DELIVERY_TEXT',
        'ALQUIMIA_SHIPPING_FROM_ENABLED',
        'ALQUIMIA_SHIPPING_FROM_TEXT',
        // WhatsApp
        'ALQUIMIA_WHATSAPP_ENABLED',
        'ALQUIMIA_WHATSAPP_NUMBER',
        'ALQUIMIA_WHATSAPP_MESSAGE',
        // Mini Carrinho
        'ALQUIMIA_MINI_CART_ENABLED',
    ];

    public function __construct()
    {
        $this->name = 'alquimiauxbooster';
        $this->tab = 'front_office_features';
        $this->version = '2.1.0';
        $this->author = 'Alquimia Dev';
        $this->need_instance = 0;
        $this->ps_versions_compliancy = [
            'min' => '1.7.0.0',
            'max' => '1.7.99.99',
        ];
        $this->bootstrap = true;

        parent::__construct();

        $this->displayName = $this->l('Alquimia UX Booster');
        $this->description = $this->l('Módulo completo de otimização de UX: prova social, urgência, incentivos, confiança e muito mais.');
        $this->confirmUninstall = $this->l('Tem certeza que deseja desinstalar este módulo?');
    }

    public function install()
    {
        return parent::install()
            && $this->registerHook('displayHeader')
            && $this->registerHook('displayProductAdditionalInfo')
            && $this->registerHook('actionFrontControllerSetMedia')
            && $this->registerHook('displayFooterProduct')
            && $this->setDefaultConfiguration();
    }

    public function uninstall()
    {
        return parent::uninstall()
            && $this->deleteConfiguration();
    }

    /**
     * Define configurações padrão do módulo
     */
    private function setDefaultConfiguration()
    {
        $defaults = [
            // Carrinho
            'ALQUIMIA_BLOCK_POPUP' => 1,
            'ALQUIMIA_INSTANT_FEEDBACK' => 1,
            'ALQUIMIA_FEEDBACK_DURATION' => 2000,
            'ALQUIMIA_BTN_ANIMATION' => 1,
            'ALQUIMIA_BLOCK_DOUBLE_CLICK' => 1,
            // Sticky & Botões
            'ALQUIMIA_STICKY_CART' => 1,
            'ALQUIMIA_BUY_NOW_BTN' => 0,
            'ALQUIMIA_DUPLICATE_BTN' => 0,
            'ALQUIMIA_SCROLL_TO_BUY' => 0,
            // Popup de Carregamento
            'ALQUIMIA_LOADING_POPUP_ENABLED' => 1,
            'ALQUIMIA_LOADING_TEXT' => 'Processando...',
            'ALQUIMIA_LOADING_BG_COLOR' => '#ffffff',
            'ALQUIMIA_LOADING_SPINNER_COLOR' => '#2196f3',
            // Personalização Visual
            'ALQUIMIA_PRIMARY_COLOR' => '#2196f3',
            'ALQUIMIA_BUY_NOW_BG_COLOR' => '#ff5722',
            'ALQUIMIA_BUY_NOW_TEXT_COLOR' => '#ffffff',
            // Urgência
            'ALQUIMIA_TIMER_ENABLED' => 1,
            'ALQUIMIA_TIMER_MINUTES' => 5,
            'ALQUIMIA_TIMER_COLOR' => '#e74c3c',
            'ALQUIMIA_TIMER_BG_COLOR' => '#fff3cd',
            'ALQUIMIA_TIMER_STYLE' => 'badge',
            'ALQUIMIA_TIMER_TEXT' => '⚡ Oferta ativa por:',
            'ALQUIMIA_STOCK_LOW_ENABLED' => 1,
            'ALQUIMIA_STOCK_LOW_THRESHOLD' => 10,
            'ALQUIMIA_STOCK_LOW_TEXT' => '⚠️ Apenas {qty} unidades restantes!',
            'ALQUIMIA_URGENCY_BAR_ENABLED' => 1,
            'ALQUIMIA_URGENCY_BAR_TEXT' => '⚡ Oferta ativa enquanto durar o estoque!',
            'ALQUIMIA_SALES_COUNT_ENABLED' => 1,
            'ALQUIMIA_SALES_COUNT_MIN' => 15,
            'ALQUIMIA_SALES_COUNT_MAX' => 89,
            'ALQUIMIA_BESTSELLER_BADGE' => 1,
            'ALQUIMIA_BESTSELLER_THRESHOLD' => 50,
            // Prova Social
            'ALQUIMIA_VIEWERS_ENABLED' => 1,
            'ALQUIMIA_VIEWERS_MIN' => 5,
            'ALQUIMIA_VIEWERS_MAX' => 29,
            'ALQUIMIA_VIEWERS_INTERVAL' => 30,
            'ALQUIMIA_VIEWERS_TEXT' => '👀 {count} pessoas estão vendo este produto agora',
            'ALQUIMIA_VIEWS_24H_ENABLED' => 1,
            'ALQUIMIA_VIEWS_24H_MIN' => 50,
            'ALQUIMIA_VIEWS_24H_MAX' => 200,
            'ALQUIMIA_BUYERS_TODAY_ENABLED' => 1,
            'ALQUIMIA_BUYERS_TODAY_MIN' => 3,
            'ALQUIMIA_BUYERS_TODAY_MAX' => 12,
            'ALQUIMIA_CART_ADDS_ENABLED' => 1,
            'ALQUIMIA_CART_ADDS_MIN' => 5,
            'ALQUIMIA_CART_ADDS_MAX' => 20,
            'ALQUIMIA_FAKE_REVIEWS_ENABLED' => 1,
            'ALQUIMIA_FAKE_REVIEWS_NAMES' => 'João,Maria,Pedro,Ana,Carlos,Fernanda,Lucas,Julia,Rafael,Camila',
            'ALQUIMIA_FAKE_REVIEWS_CITIES' => 'São Paulo,Rio de Janeiro,Belo Horizonte,Curitiba,Porto Alegre,Salvador,Brasília,Fortaleza',
            'ALQUIMIA_FAKE_REVIEWS_INTERVAL' => 45,
            // Notificações de Compra
            'ALQUIMIA_PURCHASE_NOTIF_ENABLED' => 1,
            'ALQUIMIA_PURCHASE_NOTIF_INTERVAL' => 60,
            // Incentivos
            'ALQUIMIA_DISCOUNT_TIMER_ENABLED' => 0,
            'ALQUIMIA_DISCOUNT_PERCENT' => 7,
            'ALQUIMIA_DISCOUNT_MINUTES' => 3,
            'ALQUIMIA_DISCOUNT_TEXT' => '🎁 Ganhe {percent}% OFF se comprar nos próximos {time}!',
            'ALQUIMIA_COUPON_DISPLAY_ENABLED' => 0,
            'ALQUIMIA_COUPON_CODE' => '',
            'ALQUIMIA_COUPON_PERCENT' => 10,
            'ALQUIMIA_COUPON_TEXT' => '🏷️ Use o cupom {code} e ganhe {percent}% de desconto!',
            // Confiança
            'ALQUIMIA_TRUST_BAR_ENABLED' => 1,
            'ALQUIMIA_TRUST_GUARANTEE' => 1,
            'ALQUIMIA_TRUST_INVOICE' => 1,
            'ALQUIMIA_TRUST_SECURE' => 1,
            'ALQUIMIA_TRUST_ORIGINAL' => 1,
            'ALQUIMIA_COMPANY_NAME' => 'Alquimia Indústria',
            'ALQUIMIA_COMPANY_ENABLED' => 1,
            // Valor Percebido
            'ALQUIMIA_ANCHOR_PRICE_ENABLED' => 0,
            'ALQUIMIA_ANCHOR_PRICE_PERCENT' => 60,
            'ALQUIMIA_SHOW_SAVINGS' => 1,
            'ALQUIMIA_COST_PER_USE_ENABLED' => 0,
            'ALQUIMIA_COST_PER_USE_UNIT' => 'lavagem',
            'ALQUIMIA_COST_PER_USE_AMOUNT' => 100,
            'ALQUIMIA_BEST_VALUE_BADGE' => 0,
            // Selos de Entrega
            'ALQUIMIA_DELIVERY_BADGE_ENABLED' => 1,
            'ALQUIMIA_DELIVERY_TEXT' => 'Entrega Estimada: 2 a 4 dias úteis',
            'ALQUIMIA_SHIPPING_FROM_ENABLED' => 1,
            'ALQUIMIA_SHIPPING_FROM_TEXT' => 'Enviamos de São Paulo - SP',
            // WhatsApp
            'ALQUIMIA_WHATSAPP_ENABLED' => 0,
            'ALQUIMIA_WHATSAPP_NUMBER' => '',
            'ALQUIMIA_WHATSAPP_MESSAGE' => 'Olá! Tenho interesse no produto: {product}',
            // Mini Carrinho
            'ALQUIMIA_MINI_CART_ENABLED' => 0,
        ];

        foreach ($defaults as $key => $value) {
            Configuration::updateValue($key, $value);
        }
        
        return true;
    }

    /**
     * Remove configurações ao desinstalar
     */
    private function deleteConfiguration()
    {
        foreach ($this->configKeys as $key) {
            Configuration::deleteByName($key);
        }
        return true;
    }

    /**
     * Página de configuração do módulo no Back Office
     */
    public function getContent()
    {
        $output = '';

        if (Tools::isSubmit('submitAlquimiaUxBooster')) {
            // Salva todas as configurações
            foreach ($this->configKeys as $key) {
                $value = Tools::getValue($key);
                Configuration::updateValue($key, $value);
            }
            $output .= $this->displayConfirmation($this->l('Configurações salvas com sucesso!'));
        }

        return $output . $this->renderForm();
    }

    /**
     * Renderiza o formulário de configuração
     */
    protected function renderForm()
    {
        $helper = new HelperForm();

        $helper->show_toolbar = false;
        $helper->table = $this->table;
        $helper->module = $this;
        $helper->default_form_language = $this->context->language->id;
        $helper->allow_employee_form_lang = Configuration::get('PS_BO_ALLOW_EMPLOYEE_FORM_LANG', 0);

        $helper->identifier = $this->identifier;
        $helper->submit_action = 'submitAlquimiaUxBooster';
        $helper->currentIndex = $this->context->link->getAdminLink('AdminModules', false)
            . '&configure=' . $this->name . '&tab_module=' . $this->tab . '&module_name=' . $this->name;
        $helper->token = Tools::getAdminTokenLite('AdminModules');

        $helper->tpl_vars = [
            'fields_value' => $this->getConfigFormValues(),
            'languages' => $this->context->controller->getLanguages(),
            'id_language' => $this->context->language->id,
        ];

        return $helper->generateForm([$this->getConfigForm()]);
    }

    /**
     * Define a estrutura do formulário
     */
    protected function getConfigForm()
    {
        $switchValues = [
            ['id' => 'active_on', 'value' => 1, 'label' => $this->l('Sim')],
            ['id' => 'active_off', 'value' => 0, 'label' => $this->l('Não')],
        ];

        return [
            'form' => [
                'legend' => [
                    'title' => $this->l('Configurações do Alquimia UX Booster v2.0'),
                    'icon' => 'icon-rocket',
                ],
                'tabs' => [
                    'carrinho' => $this->l('🛒 Carrinho & Botões'),
                    'urgencia' => $this->l('⏰ Urgência'),
                    'prova_social' => $this->l('👥 Prova Social'),
                    'incentivos' => $this->l('🎁 Incentivos'),
                    'confianca' => $this->l('🛡️ Confiança'),
                    'valor' => $this->l('💰 Valor Percebido'),
                    'extras' => $this->l('⚙️ Extras'),
                ],
                'input' => [
                    // ==========================================
                    // CARRINHO & BOTÕES
                    // ==========================================
                    [
                        'type' => 'html',
                        'name' => 'html_carrinho_header',
                        'html_content' => '<h4 style="color:#25b9d7;margin:15px 0 10px;border-bottom:1px solid #ddd;padding-bottom:5px;">Comportamento do Carrinho</h4>',
                        'tab' => 'carrinho',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Bloquear popup do carrinho'),
                        'name' => 'ALQUIMIA_BLOCK_POPUP',
                        'desc' => $this->l('Remove o modal/popup que aparece após adicionar produto ao carrinho'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'carrinho',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Mini-carrinho lateral'),
                        'name' => 'ALQUIMIA_MINI_CART_ENABLED',
                        'desc' => $this->l('Exibe mini-carrinho deslizante ao invés de popup (requer bloqueio de popup ativo)'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'carrinho',
                    ],
                    [
                        'type' => 'html',
                        'name' => 'html_botao_header',
                        'html_content' => '<h4 style="color:#25b9d7;margin:20px 0 10px;border-bottom:1px solid #ddd;padding-bottom:5px;">Otimização do Botão de Compra</h4>',
                        'tab' => 'carrinho',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Feedback instantâneo no botão'),
                        'name' => 'ALQUIMIA_INSTANT_FEEDBACK',
                        'desc' => $this->l('Muda o texto para "Adicionando..." e depois "Adicionado ✓"'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'carrinho',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Duração do feedback (ms)'),
                        'name' => 'ALQUIMIA_FEEDBACK_DURATION',
                        'desc' => $this->l('Tempo em milissegundos que "Adicionado ✓" fica visível'),
                        'class' => 'fixed-width-sm',
                        'tab' => 'carrinho',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Animação ao clicar'),
                        'name' => 'ALQUIMIA_BTN_ANIMATION',
                        'desc' => $this->l('Adiciona animação leve ao clicar no botão'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'carrinho',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Bloquear clique duplo'),
                        'name' => 'ALQUIMIA_BLOCK_DOUBLE_CLICK',
                        'desc' => $this->l('Previne múltiplos cliques acidentais'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'carrinho',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Sticky Add to Cart'),
                        'name' => 'ALQUIMIA_STICKY_CART',
                        'desc' => $this->l('Botão fixo no mobile e desktop ao rolar a página'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'carrinho',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Botão "Comprar Agora"'),
                        'name' => 'ALQUIMIA_BUY_NOW_BTN',
                        'desc' => $this->l('Adiciona botão que pula o carrinho e vai direto ao checkout'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'carrinho',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Duplicar botão no final'),
                        'name' => 'ALQUIMIA_DUPLICATE_BTN',
                        'desc' => $this->l('Exibe botão de compra também no final da descrição'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'carrinho',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Botão scroll-to-buy'),
                        'name' => 'ALQUIMIA_SCROLL_TO_BUY',
                        'desc' => $this->l('Botão flutuante que rola até o botão de compra'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'carrinho',
                    ],
                    [
                        'type' => 'html',
                        'name' => 'html_loading_header',
                        'html_content' => '<h4 style="color:#2196f3;margin:20px 0 10px;border-bottom:1px solid #ddd;padding-bottom:5px;">Popup de Carregamento</h4>',
                        'tab' => 'carrinho',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Popup de carregamento'),
                        'name' => 'ALQUIMIA_LOADING_POPUP_ENABLED',
                        'desc' => $this->l('Exibe animação de carregamento ao clicar em Adicionar/Comprar'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'carrinho',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Texto do carregamento'),
                        'name' => 'ALQUIMIA_LOADING_TEXT',
                        'desc' => $this->l('Ex: Processando..., Adicionando ao carrinho...'),
                        'tab' => 'carrinho',
                    ],
                    [
                        'type' => 'color',
                        'label' => $this->l('Cor do spinner'),
                        'name' => 'ALQUIMIA_LOADING_SPINNER_COLOR',
                        'tab' => 'carrinho',
                    ],
                    [
                        'type' => 'html',
                        'name' => 'html_visual_header',
                        'html_content' => '<h4 style="color:#9c27b0;margin:20px 0 10px;border-bottom:1px solid #ddd;padding-bottom:5px;">Personalização Visual</h4>',
                        'tab' => 'carrinho',
                    ],
                    [
                        'type' => 'color',
                        'label' => $this->l('Cor primária do módulo'),
                        'name' => 'ALQUIMIA_PRIMARY_COLOR',
                        'desc' => $this->l('Cor principal usada em elementos do módulo'),
                        'tab' => 'carrinho',
                    ],
                    [
                        'type' => 'color',
                        'label' => $this->l('Cor do botão "Comprar Agora"'),
                        'name' => 'ALQUIMIA_BUY_NOW_BG_COLOR',
                        'tab' => 'carrinho',
                    ],
                    [
                        'type' => 'color',
                        'label' => $this->l('Cor do texto "Comprar Agora"'),
                        'name' => 'ALQUIMIA_BUY_NOW_TEXT_COLOR',
                        'tab' => 'carrinho',
                    ],

                    // ==========================================
                    // URGÊNCIA
                    // ==========================================
                    [
                        'type' => 'html',
                        'name' => 'html_timer_header',
                        'html_content' => '<h4 style="color:#e74c3c;margin:15px 0 10px;border-bottom:1px solid #ddd;padding-bottom:5px;">Timer de Urgência</h4>',
                        'tab' => 'urgencia',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Ativar timer de urgência'),
                        'name' => 'ALQUIMIA_TIMER_ENABLED',
                        'desc' => $this->l('Exibe contador regressivo abaixo do botão'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'urgencia',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Tempo do timer (minutos)'),
                        'name' => 'ALQUIMIA_TIMER_MINUTES',
                        'class' => 'fixed-width-sm',
                        'tab' => 'urgencia',
                    ],
                    [
                        'type' => 'color',
                        'label' => $this->l('Cor do texto'),
                        'name' => 'ALQUIMIA_TIMER_COLOR',
                        'tab' => 'urgencia',
                    ],
                    [
                        'type' => 'color',
                        'label' => $this->l('Cor de fundo'),
                        'name' => 'ALQUIMIA_TIMER_BG_COLOR',
                        'tab' => 'urgencia',
                    ],
                    [
                        'type' => 'select',
                        'label' => $this->l('Estilo do timer'),
                        'name' => 'ALQUIMIA_TIMER_STYLE',
                        'options' => [
                            'query' => [
                                ['id' => 'badge', 'name' => $this->l('Badge (compacto)')],
                                ['id' => 'bar', 'name' => $this->l('Barra (largura total)')],
                                ['id' => 'text', 'name' => $this->l('Texto simples')],
                            ],
                            'id' => 'id',
                            'name' => 'name',
                        ],
                        'tab' => 'urgencia',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Texto do timer'),
                        'name' => 'ALQUIMIA_TIMER_TEXT',
                        'tab' => 'urgencia',
                    ],
                    [
                        'type' => 'html',
                        'name' => 'html_stock_header',
                        'html_content' => '<h4 style="color:#e74c3c;margin:20px 0 10px;border-bottom:1px solid #ddd;padding-bottom:5px;">Estoque & Escassez</h4>',
                        'tab' => 'urgencia',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Alerta de estoque baixo'),
                        'name' => 'ALQUIMIA_STOCK_LOW_ENABLED',
                        'desc' => $this->l('Exibe "Apenas X unidades restantes"'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'urgencia',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Limite para exibir alerta'),
                        'name' => 'ALQUIMIA_STOCK_LOW_THRESHOLD',
                        'desc' => $this->l('Exibe quando estoque for menor ou igual a este valor'),
                        'class' => 'fixed-width-sm',
                        'tab' => 'urgencia',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Texto do alerta'),
                        'name' => 'ALQUIMIA_STOCK_LOW_TEXT',
                        'desc' => $this->l('Use {qty} para quantidade. Ex: "⚠️ Apenas {qty} unidades!"'),
                        'tab' => 'urgencia',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Barra de urgência'),
                        'name' => 'ALQUIMIA_URGENCY_BAR_ENABLED',
                        'desc' => $this->l('Barra fixa com mensagem de urgência'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'urgencia',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Texto da barra'),
                        'name' => 'ALQUIMIA_URGENCY_BAR_TEXT',
                        'tab' => 'urgencia',
                    ],
                    [
                        'type' => 'html',
                        'name' => 'html_sales_header',
                        'html_content' => '<h4 style="color:#e74c3c;margin:20px 0 10px;border-bottom:1px solid #ddd;padding-bottom:5px;">Vendas & Popularidade</h4>',
                        'tab' => 'urgencia',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Contador de vendas do mês'),
                        'name' => 'ALQUIMIA_SALES_COUNT_ENABLED',
                        'desc' => $this->l('Exibe "X vendidos este mês"'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'urgencia',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Mínimo de vendas'),
                        'name' => 'ALQUIMIA_SALES_COUNT_MIN',
                        'class' => 'fixed-width-sm',
                        'tab' => 'urgencia',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Máximo de vendas'),
                        'name' => 'ALQUIMIA_SALES_COUNT_MAX',
                        'class' => 'fixed-width-sm',
                        'tab' => 'urgencia',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Badge "Mais Vendido"'),
                        'name' => 'ALQUIMIA_BESTSELLER_BADGE',
                        'desc' => $this->l('Exibe badge automático baseado em visualizações'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'urgencia',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Limite para badge'),
                        'name' => 'ALQUIMIA_BESTSELLER_THRESHOLD',
                        'desc' => $this->l('Visualizações/hora para exibir badge'),
                        'class' => 'fixed-width-sm',
                        'tab' => 'urgencia',
                    ],

                    // ==========================================
                    // PROVA SOCIAL
                    // ==========================================
                    [
                        'type' => 'html',
                        'name' => 'html_viewers_header',
                        'html_content' => '<h4 style="color:#28a745;margin:15px 0 10px;border-bottom:1px solid #ddd;padding-bottom:5px;">Visualizações em Tempo Real</h4>',
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Pessoas vendo agora'),
                        'name' => 'ALQUIMIA_VIEWERS_ENABLED',
                        'desc' => $this->l('Exibe "X pessoas estão vendo este produto"'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Mínimo'),
                        'name' => 'ALQUIMIA_VIEWERS_MIN',
                        'class' => 'fixed-width-sm',
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Máximo'),
                        'name' => 'ALQUIMIA_VIEWERS_MAX',
                        'class' => 'fixed-width-sm',
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Intervalo de atualização (seg)'),
                        'name' => 'ALQUIMIA_VIEWERS_INTERVAL',
                        'class' => 'fixed-width-sm',
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Texto'),
                        'name' => 'ALQUIMIA_VIEWERS_TEXT',
                        'desc' => $this->l('Use {count} para o número'),
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Visualizações nas últimas 24h'),
                        'name' => 'ALQUIMIA_VIEWS_24H_ENABLED',
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Mínimo 24h'),
                        'name' => 'ALQUIMIA_VIEWS_24H_MIN',
                        'class' => 'fixed-width-sm',
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Máximo 24h'),
                        'name' => 'ALQUIMIA_VIEWS_24H_MAX',
                        'class' => 'fixed-width-sm',
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'html',
                        'name' => 'html_buyers_header',
                        'html_content' => '<h4 style="color:#28a745;margin:20px 0 10px;border-bottom:1px solid #ddd;padding-bottom:5px;">Atividade de Compras</h4>',
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Compradores hoje'),
                        'name' => 'ALQUIMIA_BUYERS_TODAY_ENABLED',
                        'desc' => $this->l('Exibe "X pessoas compraram hoje"'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Mínimo'),
                        'name' => 'ALQUIMIA_BUYERS_TODAY_MIN',
                        'class' => 'fixed-width-sm',
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Máximo'),
                        'name' => 'ALQUIMIA_BUYERS_TODAY_MAX',
                        'class' => 'fixed-width-sm',
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Adições ao carrinho recentes'),
                        'name' => 'ALQUIMIA_CART_ADDS_ENABLED',
                        'desc' => $this->l('Exibe "X pessoas adicionaram nas últimas horas"'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Mínimo'),
                        'name' => 'ALQUIMIA_CART_ADDS_MIN',
                        'class' => 'fixed-width-sm',
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Máximo'),
                        'name' => 'ALQUIMIA_CART_ADDS_MAX',
                        'class' => 'fixed-width-sm',
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'html',
                        'name' => 'html_reviews_header',
                        'html_content' => '<h4 style="color:#28a745;margin:20px 0 10px;border-bottom:1px solid #ddd;padding-bottom:5px;">Notificações de Avaliações</h4>',
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Notificações de avaliações'),
                        'name' => 'ALQUIMIA_FAKE_REVIEWS_ENABLED',
                        'desc' => $this->l('Exibe "⭐ João de SP avaliou 5 estrelas há 7 min"'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Nomes (separados por vírgula)'),
                        'name' => 'ALQUIMIA_FAKE_REVIEWS_NAMES',
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Cidades (separadas por vírgula)'),
                        'name' => 'ALQUIMIA_FAKE_REVIEWS_CITIES',
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Intervalo entre notificações (seg)'),
                        'name' => 'ALQUIMIA_FAKE_REVIEWS_INTERVAL',
                        'class' => 'fixed-width-sm',
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'html',
                        'name' => 'html_purchase_header',
                        'html_content' => '<h4 style="color:#28a745;margin:20px 0 10px;border-bottom:1px solid #ddd;padding-bottom:5px;">Notificações de Compra</h4>',
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Notificações de compra'),
                        'name' => 'ALQUIMIA_PURCHASE_NOTIF_ENABLED',
                        'desc' => $this->l('Exibe "João de SP acabou de comprar há 3 min"'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'prova_social',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Intervalo entre notificações (seg)'),
                        'name' => 'ALQUIMIA_PURCHASE_NOTIF_INTERVAL',
                        'desc' => $this->l('Tempo entre cada notificação de compra'),
                        'class' => 'fixed-width-sm',
                        'tab' => 'prova_social',
                    ],

                    // ==========================================
                    // INCENTIVOS
                    // ==========================================
                    [
                        'type' => 'html',
                        'name' => 'html_discount_header',
                        'html_content' => '<h4 style="color:#f39c12;margin:15px 0 10px;border-bottom:1px solid #ddd;padding-bottom:5px;">Oferta com Tempo Limitado</h4>',
                        'tab' => 'incentivos',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Desconto por tempo limitado'),
                        'name' => 'ALQUIMIA_DISCOUNT_TIMER_ENABLED',
                        'desc' => $this->l('Exibe "Ganhe X% OFF se comprar nos próximos Y min"'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'incentivos',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Porcentagem de desconto'),
                        'name' => 'ALQUIMIA_DISCOUNT_PERCENT',
                        'class' => 'fixed-width-sm',
                        'tab' => 'incentivos',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Tempo (minutos)'),
                        'name' => 'ALQUIMIA_DISCOUNT_MINUTES',
                        'class' => 'fixed-width-sm',
                        'tab' => 'incentivos',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Texto da oferta'),
                        'name' => 'ALQUIMIA_DISCOUNT_TEXT',
                        'desc' => $this->l('Use {percent} e {time}'),
                        'tab' => 'incentivos',
                    ],
                    [
                        'type' => 'html',
                        'name' => 'html_coupon_header',
                        'html_content' => '<h4 style="color:#f39c12;margin:20px 0 10px;border-bottom:1px solid #ddd;padding-bottom:5px;">Cupom Automático</h4>',
                        'tab' => 'incentivos',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Exibir cupom no produto'),
                        'name' => 'ALQUIMIA_COUPON_DISPLAY_ENABLED',
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'incentivos',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Código do cupom'),
                        'name' => 'ALQUIMIA_COUPON_CODE',
                        'desc' => $this->l('Código exato do cupom cadastrado no PrestaShop'),
                        'tab' => 'incentivos',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Porcentagem de desconto do cupom'),
                        'name' => 'ALQUIMIA_COUPON_PERCENT',
                        'desc' => $this->l('Porcentagem de desconto que o cupom oferece (ex: 10)'),
                        'class' => 'fixed-width-sm',
                        'suffix' => '%',
                        'tab' => 'incentivos',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Texto do cupom'),
                        'name' => 'ALQUIMIA_COUPON_TEXT',
                        'desc' => $this->l('Use {code} para o código e {percent} para a porcentagem'),
                        'tab' => 'incentivos',
                    ],

                    // ==========================================
                    // CONFIANÇA
                    // ==========================================
                    [
                        'type' => 'html',
                        'name' => 'html_trust_header',
                        'html_content' => '<h4 style="color:#17a2b8;margin:15px 0 10px;border-bottom:1px solid #ddd;padding-bottom:5px;">Barra de Confiança</h4>',
                        'tab' => 'confianca',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Ativar barra de confiança'),
                        'name' => 'ALQUIMIA_TRUST_BAR_ENABLED',
                        'desc' => $this->l('Exibe selos de garantia, nota fiscal, etc.'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'confianca',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Selo: Garantia'),
                        'name' => 'ALQUIMIA_TRUST_GUARANTEE',
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'confianca',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Selo: Nota Fiscal'),
                        'name' => 'ALQUIMIA_TRUST_INVOICE',
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'confianca',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Selo: Compra Segura'),
                        'name' => 'ALQUIMIA_TRUST_SECURE',
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'confianca',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Selo: Produto Original'),
                        'name' => 'ALQUIMIA_TRUST_ORIGINAL',
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'confianca',
                    ],
                    [
                        'type' => 'html',
                        'name' => 'html_company_header',
                        'html_content' => '<h4 style="color:#17a2b8;margin:20px 0 10px;border-bottom:1px solid #ddd;padding-bottom:5px;">Empresa Responsável</h4>',
                        'tab' => 'confianca',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Mostrar empresa responsável'),
                        'name' => 'ALQUIMIA_COMPANY_ENABLED',
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'confianca',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Nome da empresa'),
                        'name' => 'ALQUIMIA_COMPANY_NAME',
                        'tab' => 'confianca',
                    ],

                    // ==========================================
                    // VALOR PERCEBIDO
                    // ==========================================
                    [
                        'type' => 'html',
                        'name' => 'html_price_header',
                        'html_content' => '<h4 style="color:#6f42c1;margin:15px 0 10px;border-bottom:1px solid #ddd;padding-bottom:5px;">Preço & Economia</h4>',
                        'tab' => 'valor',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Preço âncora'),
                        'name' => 'ALQUIMIA_ANCHOR_PRICE_ENABLED',
                        'desc' => $this->l('Exibe um preço fictício mais alto riscado acima do preço real (cria sensação de desconto)'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'valor',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Porcentagem do preço âncora'),
                        'name' => 'ALQUIMIA_ANCHOR_PRICE_PERCENT',
                        'desc' => $this->l('Quanto % acima do preço atual será o preço âncora (ex: 60 = preço atual + 60%)'),
                        'class' => 'fixed-width-sm',
                        'suffix' => '%',
                        'tab' => 'valor',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Mostrar economia'),
                        'name' => 'ALQUIMIA_SHOW_SAVINGS',
                        'desc' => $this->l('Exibe economia em R$ e porcentagem'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'valor',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Custo por uso'),
                        'name' => 'ALQUIMIA_COST_PER_USE_ENABLED',
                        'desc' => $this->l('Exibe custo por lavagem/ml/uso'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'valor',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Unidade de uso'),
                        'name' => 'ALQUIMIA_COST_PER_USE_UNIT',
                        'desc' => $this->l('Ex: lavagem, ml, aplicação'),
                        'tab' => 'valor',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Quantidade de usos'),
                        'name' => 'ALQUIMIA_COST_PER_USE_AMOUNT',
                        'desc' => $this->l('Quantos usos o produto rende'),
                        'class' => 'fixed-width-sm',
                        'tab' => 'valor',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Badge "Melhor custo-benefício"'),
                        'name' => 'ALQUIMIA_BEST_VALUE_BADGE',
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'valor',
                    ],
                    [
                        'type' => 'html',
                        'name' => 'html_delivery_header',
                        'html_content' => '<h4 style="color:#2196f3;margin:20px 0 10px;border-bottom:1px solid #ddd;padding-bottom:5px;">Selos de Entrega</h4>',
                        'tab' => 'valor',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Selo de prazo de entrega'),
                        'name' => 'ALQUIMIA_DELIVERY_BADGE_ENABLED',
                        'desc' => $this->l('Exibe prazo estimado de entrega'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'valor',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Texto do prazo'),
                        'name' => 'ALQUIMIA_DELIVERY_TEXT',
                        'desc' => $this->l('Ex: Entrega Estimada: 2 a 4 dias úteis'),
                        'tab' => 'valor',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Selo de local de envio'),
                        'name' => 'ALQUIMIA_SHIPPING_FROM_ENABLED',
                        'desc' => $this->l('Exibe de onde o produto é enviado'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'valor',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Texto do local'),
                        'name' => 'ALQUIMIA_SHIPPING_FROM_TEXT',
                        'desc' => $this->l('Ex: Enviamos de São Paulo - SP'),
                        'tab' => 'valor',
                    ],

                    // ==========================================
                    // EXTRAS
                    // ==========================================
                    [
                        'type' => 'html',
                        'name' => 'html_whatsapp_header',
                        'html_content' => '<h4 style="color:#25d366;margin:15px 0 10px;border-bottom:1px solid #ddd;padding-bottom:5px;">WhatsApp</h4>',
                        'tab' => 'extras',
                    ],
                    [
                        'type' => 'switch',
                        'label' => $this->l('Botão de WhatsApp'),
                        'name' => 'ALQUIMIA_WHATSAPP_ENABLED',
                        'desc' => $this->l('Botão fixo de WhatsApp na página do produto'),
                        'is_bool' => true,
                        'values' => $switchValues,
                        'tab' => 'extras',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Número do WhatsApp'),
                        'name' => 'ALQUIMIA_WHATSAPP_NUMBER',
                        'desc' => $this->l('Com código do país. Ex: 5511999999999'),
                        'tab' => 'extras',
                    ],
                    [
                        'type' => 'text',
                        'label' => $this->l('Mensagem padrão'),
                        'name' => 'ALQUIMIA_WHATSAPP_MESSAGE',
                        'desc' => $this->l('Use {product} para nome do produto'),
                        'tab' => 'extras',
                    ],
                ],
                'submit' => [
                    'title' => $this->l('Salvar'),
                    'class' => 'btn btn-primary pull-right',
                ],
            ],
        ];
    }

    /**
     * Retorna os valores atuais das configurações
     */
    protected function getConfigFormValues()
    {
        $values = [];
        foreach ($this->configKeys as $key) {
            $values[$key] = Configuration::get($key);
        }
        return $values;
    }

    /**
     * Hook para adicionar CSS e JS no header
     */
    public function hookDisplayHeader($params)
    {
        // Só carrega na página de produto
        if ($this->context->controller->php_self !== 'product') {
            return;
        }

        // Registra CSS
        $this->context->controller->registerStylesheet(
            'alquimia-ux-booster-css',
            'modules/' . $this->name . '/views/css/alquimiauxbooster.css',
            ['media' => 'all', 'priority' => 200]
        );

        // Registra JS
        $this->context->controller->registerJavascript(
            'alquimia-ux-booster-js',
            'modules/' . $this->name . '/views/js/alquimiauxbooster.js',
            ['position' => 'bottom', 'priority' => 200]
        );

        // Obtém informações do produto atual
        $product = $this->context->controller->getProduct();
        $productName = $product ? $product->name : '';
        $productPrice = $product ? $product->price : 0;
        $productPriceOld = $product ? $product->price_without_reduction : 0;
        $productStock = $product ? Product::getQuantity($product->id) : 0;

        // Passa configurações para o JavaScript
        Media::addJsDef([
            'alquimiaUxBooster' => [
                // Produto
                'productName' => $productName,
                'productPrice' => (float) $productPrice,
                'productPriceOld' => (float) $productPriceOld,
                'productStock' => (int) $productStock,
                'checkoutUrl' => $this->context->link->getPageLink('order'),
                
                // Carrinho
                'blockPopup' => (bool) Configuration::get('ALQUIMIA_BLOCK_POPUP'),
                'miniCartEnabled' => (bool) Configuration::get('ALQUIMIA_MINI_CART_ENABLED'),
                'instantFeedback' => (bool) Configuration::get('ALQUIMIA_INSTANT_FEEDBACK'),
                'feedbackDuration' => (int) Configuration::get('ALQUIMIA_FEEDBACK_DURATION'),
                'btnAnimation' => (bool) Configuration::get('ALQUIMIA_BTN_ANIMATION'),
                'blockDoubleClick' => (bool) Configuration::get('ALQUIMIA_BLOCK_DOUBLE_CLICK'),
                'stickyCart' => (bool) Configuration::get('ALQUIMIA_STICKY_CART'),
                'buyNowBtn' => (bool) Configuration::get('ALQUIMIA_BUY_NOW_BTN'),
                'duplicateBtn' => (bool) Configuration::get('ALQUIMIA_DUPLICATE_BTN'),
                'scrollToBuy' => (bool) Configuration::get('ALQUIMIA_SCROLL_TO_BUY'),
                
                // Popup de Carregamento
                'loadingPopupEnabled' => (bool) Configuration::get('ALQUIMIA_LOADING_POPUP_ENABLED'),
                'loadingText' => Configuration::get('ALQUIMIA_LOADING_TEXT'),
                'loadingSpinnerColor' => Configuration::get('ALQUIMIA_LOADING_SPINNER_COLOR'),
                
                // Personalização Visual
                'primaryColor' => Configuration::get('ALQUIMIA_PRIMARY_COLOR'),
                'buyNowBgColor' => Configuration::get('ALQUIMIA_BUY_NOW_BG_COLOR'),
                'buyNowTextColor' => Configuration::get('ALQUIMIA_BUY_NOW_TEXT_COLOR'),
                
                // Urgência
                'timerEnabled' => (bool) Configuration::get('ALQUIMIA_TIMER_ENABLED'),
                'timerMinutes' => (int) Configuration::get('ALQUIMIA_TIMER_MINUTES'),
                'timerColor' => Configuration::get('ALQUIMIA_TIMER_COLOR'),
                'timerBgColor' => Configuration::get('ALQUIMIA_TIMER_BG_COLOR'),
                'timerStyle' => Configuration::get('ALQUIMIA_TIMER_STYLE'),
                'timerText' => Configuration::get('ALQUIMIA_TIMER_TEXT'),
                'stockLowEnabled' => (bool) Configuration::get('ALQUIMIA_STOCK_LOW_ENABLED'),
                'stockLowThreshold' => (int) Configuration::get('ALQUIMIA_STOCK_LOW_THRESHOLD'),
                'stockLowText' => Configuration::get('ALQUIMIA_STOCK_LOW_TEXT'),
                'urgencyBarEnabled' => (bool) Configuration::get('ALQUIMIA_URGENCY_BAR_ENABLED'),
                'urgencyBarText' => Configuration::get('ALQUIMIA_URGENCY_BAR_TEXT'),
                'salesCountEnabled' => (bool) Configuration::get('ALQUIMIA_SALES_COUNT_ENABLED'),
                'salesCountMin' => (int) Configuration::get('ALQUIMIA_SALES_COUNT_MIN'),
                'salesCountMax' => (int) Configuration::get('ALQUIMIA_SALES_COUNT_MAX'),
                'bestsellerBadge' => (bool) Configuration::get('ALQUIMIA_BESTSELLER_BADGE'),
                'bestsellerThreshold' => (int) Configuration::get('ALQUIMIA_BESTSELLER_THRESHOLD'),
                
                // Prova Social
                'viewersEnabled' => (bool) Configuration::get('ALQUIMIA_VIEWERS_ENABLED'),
                'viewersMin' => (int) Configuration::get('ALQUIMIA_VIEWERS_MIN'),
                'viewersMax' => (int) Configuration::get('ALQUIMIA_VIEWERS_MAX'),
                'viewersInterval' => (int) Configuration::get('ALQUIMIA_VIEWERS_INTERVAL'),
                'viewersText' => Configuration::get('ALQUIMIA_VIEWERS_TEXT'),
                'views24hEnabled' => (bool) Configuration::get('ALQUIMIA_VIEWS_24H_ENABLED'),
                'views24hMin' => (int) Configuration::get('ALQUIMIA_VIEWS_24H_MIN'),
                'views24hMax' => (int) Configuration::get('ALQUIMIA_VIEWS_24H_MAX'),
                'buyersTodayEnabled' => (bool) Configuration::get('ALQUIMIA_BUYERS_TODAY_ENABLED'),
                'buyersTodayMin' => (int) Configuration::get('ALQUIMIA_BUYERS_TODAY_MIN'),
                'buyersTodayMax' => (int) Configuration::get('ALQUIMIA_BUYERS_TODAY_MAX'),
                'cartAddsEnabled' => (bool) Configuration::get('ALQUIMIA_CART_ADDS_ENABLED'),
                'cartAddsMin' => (int) Configuration::get('ALQUIMIA_CART_ADDS_MIN'),
                'cartAddsMax' => (int) Configuration::get('ALQUIMIA_CART_ADDS_MAX'),
                'fakeReviewsEnabled' => (bool) Configuration::get('ALQUIMIA_FAKE_REVIEWS_ENABLED'),
                'fakeReviewsNames' => Configuration::get('ALQUIMIA_FAKE_REVIEWS_NAMES'),
                'fakeReviewsCities' => Configuration::get('ALQUIMIA_FAKE_REVIEWS_CITIES'),
                'fakeReviewsInterval' => (int) Configuration::get('ALQUIMIA_FAKE_REVIEWS_INTERVAL'),
                'purchaseNotifEnabled' => (bool) Configuration::get('ALQUIMIA_PURCHASE_NOTIF_ENABLED'),
                'purchaseNotifInterval' => (int) Configuration::get('ALQUIMIA_PURCHASE_NOTIF_INTERVAL'),
                
                // Incentivos
                'discountTimerEnabled' => (bool) Configuration::get('ALQUIMIA_DISCOUNT_TIMER_ENABLED'),
                'discountPercent' => (int) Configuration::get('ALQUIMIA_DISCOUNT_PERCENT'),
                'discountMinutes' => (int) Configuration::get('ALQUIMIA_DISCOUNT_MINUTES'),
                'discountText' => Configuration::get('ALQUIMIA_DISCOUNT_TEXT'),
                'couponDisplayEnabled' => (bool) Configuration::get('ALQUIMIA_COUPON_DISPLAY_ENABLED'),
                'couponCode' => Configuration::get('ALQUIMIA_COUPON_CODE'),
                'couponPercent' => (int) Configuration::get('ALQUIMIA_COUPON_PERCENT'),
                'couponText' => Configuration::get('ALQUIMIA_COUPON_TEXT'),
                
                // Confiança
                'trustBarEnabled' => (bool) Configuration::get('ALQUIMIA_TRUST_BAR_ENABLED'),
                'trustGuarantee' => (bool) Configuration::get('ALQUIMIA_TRUST_GUARANTEE'),
                'trustInvoice' => (bool) Configuration::get('ALQUIMIA_TRUST_INVOICE'),
                'trustSecure' => (bool) Configuration::get('ALQUIMIA_TRUST_SECURE'),
                'trustOriginal' => (bool) Configuration::get('ALQUIMIA_TRUST_ORIGINAL'),
                'companyEnabled' => (bool) Configuration::get('ALQUIMIA_COMPANY_ENABLED'),
                'companyName' => Configuration::get('ALQUIMIA_COMPANY_NAME'),
                
                // Valor Percebido
                'anchorPriceEnabled' => (bool) Configuration::get('ALQUIMIA_ANCHOR_PRICE_ENABLED'),
                'anchorPricePercent' => (int) Configuration::get('ALQUIMIA_ANCHOR_PRICE_PERCENT'),
                'showSavings' => (bool) Configuration::get('ALQUIMIA_SHOW_SAVINGS'),
                'costPerUseEnabled' => (bool) Configuration::get('ALQUIMIA_COST_PER_USE_ENABLED'),
                'costPerUseUnit' => Configuration::get('ALQUIMIA_COST_PER_USE_UNIT'),
                'costPerUseAmount' => (int) Configuration::get('ALQUIMIA_COST_PER_USE_AMOUNT'),
                'bestValueBadge' => (bool) Configuration::get('ALQUIMIA_BEST_VALUE_BADGE'),
                
                // Selos de Entrega
                'deliveryBadgeEnabled' => (bool) Configuration::get('ALQUIMIA_DELIVERY_BADGE_ENABLED'),
                'deliveryText' => Configuration::get('ALQUIMIA_DELIVERY_TEXT'),
                'shippingFromEnabled' => (bool) Configuration::get('ALQUIMIA_SHIPPING_FROM_ENABLED'),
                'shippingFromText' => Configuration::get('ALQUIMIA_SHIPPING_FROM_TEXT'),
                
                // WhatsApp
                'whatsappEnabled' => (bool) Configuration::get('ALQUIMIA_WHATSAPP_ENABLED'),
                'whatsappNumber' => Configuration::get('ALQUIMIA_WHATSAPP_NUMBER'),
                'whatsappMessage' => Configuration::get('ALQUIMIA_WHATSAPP_MESSAGE'),
                
                // Traduções
                'translations' => [
                    'adding' => $this->l('Adicionando...'),
                    'added' => $this->l('Adicionado ✓'),
                    'addToCart' => $this->l('Adicionar ao Carrinho'),
                    'buyNow' => $this->l('Comprar Agora'),
                    'scrollToBuy' => $this->l('Comprar'),
                    'viewersNow' => $this->l('pessoas estão vendo agora'),
                    'views24h' => $this->l('visualizações nas últimas 24h'),
                    'buyersToday' => $this->l('pessoas compraram hoje'),
                    'cartAdds' => $this->l('pessoas adicionaram ao carrinho'),
                    'salesMonth' => $this->l('vendidos este mês'),
                    'stockLow' => $this->l('Apenas {qty} unidades restantes!'),
                    'guarantee' => $this->l('Garantia'),
                    'invoice' => $this->l('Nota Fiscal'),
                    'secure' => $this->l('Compra Segura'),
                    'original' => $this->l('Produto Original'),
                    'soldBy' => $this->l('Vendido e entregue por'),
                    'savings' => $this->l('Você economiza'),
                    'costPerUse' => $this->l('Apenas {cost} por {unit}'),
                    'bestValue' => $this->l('Melhor Custo-Benefício'),
                    'bestseller' => $this->l('Mais Vendido'),
                    'copyCoupon' => $this->l('Copiar cupom'),
                    'copied' => $this->l('Copiado!'),
                    'whatsappHelp' => $this->l('Dúvidas? Fale conosco'),
                    'justBought' => $this->l('acabou de comprar'),
                    'minutesAgo' => $this->l('há {min} min'),
                    'off' => $this->l('OFF'),
                ],
            ],
        ]);
    }

    /**
     * Hook alternativo para media
     */
    public function hookActionFrontControllerSetMedia($params)
    {
        // Backup hook para garantir carregamento
    }

    /**
     * Hook para adicionar elementos na página do produto
     */
    public function hookDisplayProductAdditionalInfo($params)
    {
        // Os elementos serão injetados via JavaScript para maior compatibilidade
        return '';
    }

    /**
     * Hook para footer do produto
     */
    public function hookDisplayFooterProduct($params)
    {
        // Usado para botão duplicado no final
        return '';
    }
}
