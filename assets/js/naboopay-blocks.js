/**
 * naboopay-blocks.js
 *
 * Ce fichier enregistre Naboopay dans le système de paiement
 * des Checkout Blocks Gutenberg de WooCommerce.
 *
 * Le checkout par blocs est une application React.js.
 * Ce fichier doit être chargé côté client (navigateur) pour
 * que Naboopay apparaisse comme option de paiement dans le bloc checkout.
 *
 * STRUCTURE :
 * - On récupère les données envoyées par PHP (titre, description, icône)
 * - On crée un composant React simple qui affiche ces données
 * - On enregistre ce composant dans le registre WooCommerce Blocks
 *
 * FICHIER À PLACER DANS : assets/js/naboopay-blocks.js
 */

( function() {
    'use strict';

    /**
     * Récupération des données PHP envoyées via get_payment_method_data()
     *
     * WooCommerce Blocks expose ces données via window.wc.wcSettings.getSetting().
     * La clé est toujours : {payment_method_id}_data
     * Donc pour notre gateway 'naboopay' : 'naboopay_data'
     */
    var naboopayData = window.wc.wcSettings.getSetting( 'naboopay_data', {} );

    /**
     * Titre affiché dans la liste des méthodes de paiement
     * Exemple : "Naboopay"
     */
    var title = window.wp.htmlEntities.decodeEntities( naboopayData.title )
        || window.wp.i18n.__( 'Naboopay', 'naboopay-gateway' );

    /**
     * Composant React : Contenu affiché quand Naboopay est sélectionné
     *
     * C'est un composant fonctionnel React simple.
     * Il affiche la description configurée dans l'admin WooCommerce.
     *
     * Exemple d'affichage :
     * "Payez via Wave, Orange Money ou carte bancaire en toute sécurité"
     */
    var NaboopayContent = function() {
        return window.wp.element.createElement(
            'div',
            { className: 'naboopay-block-description' },
            window.wp.htmlEntities.decodeEntities(
                naboopayData.description || ''
            )
        );
    };

    /**
     * Configuration complète de la méthode de paiement pour les Blocks
     *
     * Cette configuration "traduit" notre gateway PHP en composants React
     * compréhensibles par le système de blocs WooCommerce.
     */
    var NaboopayPaymentMethod = {
        /**
         * name : doit correspondre exactement à $this->id dans WC_Gateway_Naboopay
         * C'est l'identifiant qui fait le lien entre PHP et JavaScript
         */
        name: 'naboopay',

        /**
         * label : texte + icône affichés dans la liste de sélection des paiements
         */
        label: window.wp.element.createElement(
            'span',
            { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
            naboopayData.icon
                ? window.wp.element.createElement( 'img', {
                    src: naboopayData.icon,
                    alt: 'Naboopay',
                    style: { height: '24px', width: 'auto' }
                } )
                : null,
            title
        ),

        /**
         * content : composant React affiché quand l'utilisateur sélectionne Naboopay
         * Affiche la description de la méthode de paiement
         */
        content: window.wp.element.createElement( NaboopayContent ),

        /**
         * edit : composant affiché dans l'éditeur Gutenberg (backend WordPress)
         * Identique au content pour simplicité
         */
        edit: window.wp.element.createElement( NaboopayContent ),

        /**
         * canMakePayment : fonction qui détermine si Naboopay doit être affiché
         *
         * Retourne toujours true = toujours disponible.
         * On pourrait ici filtrer selon le pays, la devise, le montant, etc.
         * Exemple : return cartData.cartTotals.currency_code === 'XOF';
         */
        canMakePayment: function() {
            return true;
        },

        /**
         * ariaLabel : texte pour l'accessibilité (lecteurs d'écran)
         */
        ariaLabel: title,

        /**
         * supports : fonctionnalités supportées par ce gateway
         * Doit correspondre à $this->supports dans WC_Gateway_Naboopay
         */
        supports: {
            features: naboopayData.supports || [ 'products' ],
        },
    };

    /**
     * Enregistrement final dans le registre WooCommerce Blocks
     *
     * C'est cette ligne qui rend Naboopay visible dans le checkout Gutenberg.
     * window.wc.wcBlocksRegistry est fourni par WooCommerce Blocks.
     */
    window.wc.wcBlocksRegistry.registerPaymentMethod( NaboopayPaymentMethod );

} )();