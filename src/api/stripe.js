/**
 * Stripe API Service
 * 
 * This service handles interactions with the Stripe API for payment processing.
 */

import axios from 'axios';

// API configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const API_KEY = import.meta.env.VITE_STRIPE_API_KEY;

// Create axios instance with default config
const stripeApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${API_KEY}`
  }
});

/**
 * Create a payment intent
 * @param {Object} paymentData - Payment data
 * @returns {Promise<Object>} - Payment intent object
 */
export async function createPaymentIntent(paymentData) {
  try {
    // In development, return mock data if no API key is available
    if (!API_KEY) {
      return getMockPaymentIntent(paymentData);
    }
    
    const response = await stripeApi.post('/payment-intents', paymentData);
    return response.data;
  } catch (error) {
    console.error('Error creating payment intent:', error);
    throw error;
  }
}

/**
 * Create a customer
 * @param {Object} customerData - Customer data
 * @returns {Promise<Object>} - Customer object
 */
export async function createCustomer(customerData) {
  try {
    if (!API_KEY) {
      return getMockCustomer(customerData);
    }
    
    const response = await stripeApi.post('/customers', customerData);
    return response.data;
  } catch (error) {
    console.error('Error creating customer:', error);
    throw error;
  }
}

/**
 * Create a subscription
 * @param {Object} subscriptionData - Subscription data
 * @returns {Promise<Object>} - Subscription object
 */
export async function createSubscription(subscriptionData) {
  try {
    if (!API_KEY) {
      return getMockSubscription(subscriptionData);
    }
    
    const response = await stripeApi.post('/subscriptions', subscriptionData);
    return response.data;
  } catch (error) {
    console.error('Error creating subscription:', error);
    throw error;
  }
}

/**
 * Get payment methods for a customer
 * @param {string} customerId - Customer ID
 * @returns {Promise<Array>} - Array of payment methods
 */
export async function getPaymentMethods(customerId) {
  try {
    if (!API_KEY) {
      return getMockPaymentMethods();
    }
    
    const response = await stripeApi.get(`/customers/${customerId}/payment-methods`);
    return response.data.data;
  } catch (error) {
    console.error('Error getting payment methods:', error);
    throw error;
  }
}

/**
 * Process a payment
 * @param {Object} paymentData - Payment data
 * @returns {Promise<Object>} - Payment result
 */
export async function processPayment(paymentData) {
  try {
    if (!API_KEY) {
      return getMockPaymentResult(paymentData);
    }
    
    // Create payment intent
    const paymentIntent = await createPaymentIntent({
      amount: paymentData.amount,
      currency: paymentData.currency || 'usd',
      payment_method: paymentData.paymentMethodId,
      customer: paymentData.customerId,
      description: paymentData.description
    });
    
    // Confirm payment intent
    const response = await stripeApi.post(`/payment-intents/${paymentIntent.id}/confirm`);
    return response.data;
  } catch (error) {
    console.error('Error processing payment:', error);
    throw error;
  }
}

// Mock data for development and testing
function getMockPaymentIntent(paymentData) {
  return {
    id: `pi_${Date.now()}`,
    object: 'payment_intent',
    amount: paymentData.amount,
    currency: paymentData.currency || 'usd',
    status: 'requires_confirmation',
    client_secret: `pi_${Date.now()}_secret_${Math.random().toString(36).substring(2, 15)}`,
    created: Math.floor(Date.now() / 1000),
    description: paymentData.description
  };
}

function getMockCustomer(customerData) {
  return {
    id: `cus_${Date.now()}`,
    object: 'customer',
    email: customerData.email,
    name: customerData.name,
    created: Math.floor(Date.now() / 1000)
  };
}

function getMockSubscription(subscriptionData) {
  return {
    id: `sub_${Date.now()}`,
    object: 'subscription',
    customer: subscriptionData.customer,
    status: 'active',
    current_period_start: Math.floor(Date.now() / 1000),
    current_period_end: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60, // 30 days
    items: {
      data: [
        {
          id: `si_${Date.now()}`,
          price: {
            id: subscriptionData.price,
            product: `prod_${Math.random().toString(36).substring(2, 15)}`,
            unit_amount: 999, // $9.99
            currency: 'usd',
            recurring: {
              interval: 'month'
            }
          }
        }
      ]
    }
  };
}

function getMockPaymentMethods() {
  return [
    {
      id: `pm_${Date.now()}_1`,
      object: 'payment_method',
      type: 'card',
      card: {
        brand: 'visa',
        last4: '4242',
        exp_month: 12,
        exp_year: 2025
      }
    },
    {
      id: `pm_${Date.now()}_2`,
      object: 'payment_method',
      type: 'card',
      card: {
        brand: 'mastercard',
        last4: '5555',
        exp_month: 10,
        exp_year: 2024
      }
    }
  ];
}

function getMockPaymentResult(paymentData) {
  return {
    id: `pi_${Date.now()}`,
    object: 'payment_intent',
    amount: paymentData.amount,
    currency: paymentData.currency || 'usd',
    status: 'succeeded',
    client_secret: `pi_${Date.now()}_secret_${Math.random().toString(36).substring(2, 15)}`,
    created: Math.floor(Date.now() / 1000),
    description: paymentData.description
  };
}

