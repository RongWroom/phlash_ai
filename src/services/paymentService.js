// src/services/paymentService.js

// Payment service for Stripe integration
class PaymentService {
    constructor() {
        this.stripe = null;
        this.elements = null;
        this.paymentIntents = new Map();
        this.notifications = [];
        this.initializeStripe();
    }

    // Initialize Stripe
    async initializeStripe() {
        try {
            // In a real implementation, load Stripe from CDN or import
            // For now, we'll simulate the initialization
            console.log('Stripe payment service initialized');

            // Simulate Stripe.js loading
            this.stripe = {
                paymentIntents: {
                    create: this.simulateCreatePaymentIntent.bind(this),
                    confirmCardPayment: this.simulateConfirmPayment.bind(this),
                    retrieve: this.simulateRetrievePaymentIntent.bind(this)
                },
                paymentMethods: {
                    create: this.simulateCreatePaymentMethod.bind(this)
                }
            };

            return true;
        } catch (error) {
            console.error('Failed to initialize Stripe:', error);
            return false;
        }
    }

    // Create payment intent
    async createPaymentIntent(amount, currency = 'gbp', metadata = {}) {
        try {
            const paymentIntentData = {
                amount: Math.round(amount * 100), // Convert to smallest currency unit
                currency: currency.toLowerCase(),
                metadata: {
                    ...metadata,
                    service: 'phlash_photography',
                    created_at: new Date().toISOString()
                },
                description: metadata.description || 'Photography booking payment',
                receipt_email: metadata.customer_email,
                setup_future_usage: metadata.save_card ? 'off_session' : undefined
            };

            console.log('Creating payment intent:', paymentIntentData);

            // In real implementation, call Stripe API
            const paymentIntent = await this.simulateCreatePaymentIntent(paymentIntentData);

            // Store payment intent locally
            this.paymentIntents.set(paymentIntent.id, {
                ...paymentIntent,
                created_at: new Date().toISOString(),
                status_history: [paymentIntent.status]
            });

            // Notify user
            this.createNotification({
                type: 'payment_created',
                title: 'Payment Setup Complete',
                message: `Payment of ${this.formatAmount(amount, currency)} has been prepared. Ready for card details.`,
                paymentIntentId: paymentIntent.id,
                amount,
                currency
            });

            return {
                success: true,
                paymentIntent,
                clientSecret: paymentIntent.client_secret
            };
        } catch (error) {
            console.error('Error creating payment intent:', error);
            this.createNotification({
                type: 'payment_error',
                title: 'Payment Setup Failed',
                message: 'There was an issue setting up your payment. Please try again.',
                error: error.message
            });
            return { success: false, error: error.message };
        }
    }

    // Confirm payment
    async confirmPayment(clientSecret, paymentMethod, returnUrl) {
        try {
            console.log('Confirming payment with client secret:', clientSecret.substring(0, 20) + '...');

            // In real implementation, call Stripe API
            const result = await this.simulateConfirmPayment(clientSecret, {
                payment_method: paymentMethod,
                return_url: returnUrl
            });

            if (result.error) {
                throw new Error(result.error.message);
            }

            // Update payment intent status
            const paymentIntentId = this.extractPaymentIntentId(clientSecret);
            this.updatePaymentIntentStatus(paymentIntentId, result.paymentIntent.status);

            // Create success notification
            this.createNotification({
                type: 'payment_success',
                title: 'Payment Successful! 🎉',
                message: `Your payment of ${this.formatAmount(result.paymentIntent.amount / 100, result.paymentIntent.currency)} has been processed successfully.`,
                paymentIntentId: result.paymentIntent.id,
                amount: result.paymentIntent.amount / 100,
                currency: result.paymentIntent.currency
            });

            return {
                success: true,
                paymentIntent: result.paymentIntent,
                redirectUrl: result.paymentIntent.next_action?.redirect_to_url?.url
            };
        } catch (error) {
            console.error('Error confirming payment:', error);
            this.createNotification({
                type: 'payment_failed',
                title: 'Payment Failed',
                message: `Your payment could not be processed: ${error.message}`,
                error: error.message
            });
            return { success: false, error: error.message };
        }
    }

    // Create subscription for recurring payments
    async createSubscription(priceId, customerEmail, metadata = {}) {
        try {
            console.log('Creating subscription for:', customerEmail);

            // In real implementation, this would create a subscription via Stripe
            const subscription = await this.simulateCreateSubscription({
                customer_email: customerEmail,
                price_id: priceId,
                metadata: {
                    ...metadata,
                    service: 'phlash_photography'
                }
            });

            this.createNotification({
                type: 'subscription_created',
                title: 'Subscription Activated',
                message: 'Your photography subscription has been successfully activated.',
                subscriptionId: subscription.id
            });

            return { success: true, subscription };
        } catch (error) {
            console.error('Error creating subscription:', error);
            this.createNotification({
                type: 'subscription_error',
                title: 'Subscription Failed',
                message: `Could not create subscription: ${error.message}`,
                error: error.message
            });
            return { success: false, error: error.message };
        }
    }

    // Process refund
    async processRefund(paymentIntentId, amount = null, reason = 'requested_by_customer') {
        try {
            console.log('Processing refund for payment:', paymentIntentId);

            // In real implementation, create refund via Stripe
            const refund = await this.simulateCreateRefund({
                payment_intent: paymentIntentId,
                amount: amount,
                reason: reason,
                metadata: {
                    service: 'phlash_photography',
                    processed_at: new Date().toISOString()
                }
            });

            this.createNotification({
                type: 'refund_processed',
                title: 'Refund Processed',
                message: `Refund of ${this.formatAmount(refund.amount / 100, refund.currency)} has been processed.`,
                refundId: refund.id,
                paymentIntentId,
                amount: refund.amount / 100,
                currency: refund.currency
            });

            return { success: true, refund };
        } catch (error) {
            console.error('Error processing refund:', error);
            this.createNotification({
                type: 'refund_error',
                title: 'Refund Failed',
                message: `Could not process refund: ${error.message}`,
                error: error.message
            });
            return { success: false, error: error.message };
        }
    }

    // Get payment status
    async getPaymentStatus(paymentIntentId) {
        try {
            const paymentIntent = this.paymentIntents.get(paymentIntentId);
            if (!paymentIntent) {
                // In real implementation, fetch from Stripe
                const result = await this.simulateRetrievePaymentIntent(paymentIntentId);
                return result;
            }
            return paymentIntent;
        } catch (error) {
            console.error('Error getting payment status:', error);
            return null;
        }
    }

    // Create customer
    async createCustomer(email, name, phone = null) {
        try {
            console.log('Creating customer:', email);

            // In real implementation, create customer via Stripe
            const customer = await this.simulateCreateCustomer({
                email,
                name,
                phone,
                metadata: {
                    service: 'phlash_photography',
                    created_at: new Date().toISOString()
                }
            });

            return { success: true, customer };
        } catch (error) {
            console.error('Error creating customer:', error);
            return { success: false, error: error.message };
        }
    }

    // Create notification
    createNotification(notification) {
        const fullNotification = {
            ...notification,
            id: `payment_notif_${Date.now()}`,
            timestamp: new Date().toISOString(),
            read: false
        };

        this.notifications.unshift(fullNotification);

        // Keep only last 20 payment notifications
        this.notifications = this.notifications.slice(0, 20);

        // In real implementation, you might want to persist these notifications
        console.log('Payment notification created:', fullNotification);

        // Emit event for UI updates
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('paymentNotification', {
                detail: fullNotification
            }));
        }

        return fullNotification;
    }

    // Get notifications
    getNotifications() {
        return this.notifications;
    }

    // Mark notification as read
    markNotificationAsRead(notificationId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
            return true;
        }
        return false;
    }

    // Format amount for display
    formatAmount(amount, currency) {
        const currencySymbols = {
            gbp: '£',
            usd: '$',
            eur: '€',
            cad: 'C$',
            aud: 'A$'
        };

        const symbol = currencySymbols[currency.toLowerCase()] || currency.toUpperCase();
        return `${symbol}${amount.toLocaleString()}`;
    }

    // Update payment intent status
    updatePaymentIntentStatus(paymentIntentId, newStatus) {
        const paymentIntent = this.paymentIntents.get(paymentIntentId);
        if (paymentIntent) {
            paymentIntent.status = newStatus;
            paymentIntent.status_history.push({
                status: newStatus,
                timestamp: new Date().toISOString()
            });
            paymentIntent.last_updated = new Date().toISOString();
        }
    }

    // Extract payment intent ID from client secret
    extractPaymentIntentId(clientSecret) {
        // Client secret format: pi_xxx_secret_xxx
        return clientSecret.split('_secret_')[0];
    }

    // Simulate Stripe API calls (replace with real Stripe calls)
    async simulateCreatePaymentIntent(data) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));

        const paymentIntent = {
            id: `pi_${Date.now()}`,
            client_secret: `pi_${Date.now()}_secret_${Math.random().toString(36).substr(2, 9)}`,
            amount: data.amount,
            currency: data.currency,
            status: 'requires_payment_method',
            metadata: data.metadata,
            description: data.description
        };

        console.log('Simulated payment intent created:', paymentIntent.id);
        return paymentIntent;
    }

    async simulateConfirmPayment(clientSecret, data) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Simulate success/failure randomly (90% success rate)
        const isSuccess = Math.random() > 0.1;

        if (isSuccess) {
            return {
                paymentIntent: {
                    id: this.extractPaymentIntentId(clientSecret),
                    status: 'succeeded',
                    amount: 250000, // Example: £2500
                    currency: 'gbp'
                }
            };
        } else {
            return {
                error: {
                    message: 'Your card was declined. Please try a different payment method.'
                }
            };
        }
    }

    async simulateRetrievePaymentIntent(paymentIntentId) {
        const paymentIntent = this.paymentIntents.get(paymentIntentId);
        return paymentIntent || { id: paymentIntentId, status: 'unknown' };
    }

    async simulateCreatePaymentMethod(data) {
        await new Promise(resolve => setTimeout(resolve, 300));
        return {
            id: `pm_${Date.now()}`,
            type: 'card',
            card: {
                brand: 'visa',
                last4: '4242'
            }
        };
    }

    async simulateCreateSubscription(data) {
        await new Promise(resolve => setTimeout(resolve, 800));
        return {
            id: `sub_${Date.now()}`,
            status: 'active',
            current_period_start: Date.now(),
            current_period_end: Date.now() + (30 * 24 * 60 * 60 * 1000), // 30 days
            customer: `cus_${Date.now()}`
        };
    }

    async simulateCreateRefund(data) {
        await new Promise(resolve => setTimeout(resolve, 600));
        return {
            id: `ref_${Date.now()}`,
            amount: data.amount || 250000,
            currency: 'gbp',
            status: 'succeeded'
        };
    }

    async simulateCreateCustomer(data) {
        await new Promise(resolve => setTimeout(resolve, 400));
        return {
            id: `cus_${Date.now()}`,
            email: data.email,
            name: data.name,
            phone: data.phone,
            created: Date.now()
        };
    }
}

// Create singleton instance
export const paymentService = new PaymentService();

// Export convenience functions
export const createPaymentIntent = (amount, currency, metadata) =>
    paymentService.createPaymentIntent(amount, currency, metadata);

export const confirmPayment = (clientSecret, paymentMethod, returnUrl) =>
    paymentService.confirmPayment(clientSecret, paymentMethod, returnUrl);

export const processRefund = (paymentIntentId, amount, reason) =>
    paymentService.processRefund(paymentIntentId, amount, reason);

export const getPaymentStatus = (paymentIntentId) =>
    paymentService.getPaymentStatus(paymentIntentId);

export const createCustomer = (email, name, phone) =>
    paymentService.createCustomer(email, name, phone);

export default paymentService;
