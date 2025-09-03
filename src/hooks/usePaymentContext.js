import { useWalletClient } from "wagmi";
import { useCallback, useState } from "react";
import axios from "axios";
import { withPaymentInterceptor, decodeXPaymentResponse } from "x402-axios";
import { useAuth } from "../context/AuthContext";
import { createPaymentIntent, processPayment, createCustomer, getPaymentMethods } from "../api/stripe";

export function usePaymentContext() {
  const { data: walletClient, isError, isLoading } = useWalletClient();
  const { user } = useAuth();
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState(null);
  const [paymentMethods, setPaymentMethods] = useState([]);
  
  // Create a payment session using crypto wallet
  const createCryptoSession = useCallback(async (amount) => {
    try {
      setPaymentLoading(true);
      setPaymentError(null);
      
      if (!walletClient || !walletClient.account) throw new Error("Please connect your wallet");
      if (isError) throw new Error("Wallet not connected");
      if (isLoading) throw new Error("Wallet is loading");
      
      const baseClient = axios.create({
        baseURL: "https://payments.vistara.dev",
        headers: {
          "Content-Type": "application/json",
        },
      });
      
      const apiClient = withPaymentInterceptor(baseClient, walletClient);
      const response = await apiClient.post("/api/payment", { amount });
      const paymentResponse = response.config.headers["X-PAYMENT"];
      
      if (!paymentResponse) throw new Error("Payment response is absent");
      const decoded = decodeXPaymentResponse(paymentResponse);
      console.log(`Decoded payment response: ${JSON.stringify(decoded)}`);
      
      return { success: true, data: decoded };
    } catch (err) {
      setPaymentError(err.message);
      return { success: false, error: err.message };
    } finally {
      setPaymentLoading(false);
    }
  }, [walletClient, isError, isLoading]);
  
  // Create a payment session using credit card
  const createCardSession = useCallback(async (paymentData) => {
    try {
      setPaymentLoading(true);
      setPaymentError(null);
      
      if (!user) throw new Error("User not authenticated");
      
      // Create or get customer
      let customerId = user.stripeCustomerId;
      
      if (!customerId) {
        const customer = await createCustomer({
          email: user.email,
          name: user.username
        });
        customerId = customer.id;
      }
      
      // Create payment intent
      const paymentIntent = await createPaymentIntent({
        amount: paymentData.amount,
        currency: paymentData.currency || 'usd',
        customer: customerId,
        description: paymentData.description
      });
      
      return { success: true, data: paymentIntent };
    } catch (err) {
      setPaymentError(err.message);
      return { success: false, error: err.message };
    } finally {
      setPaymentLoading(false);
    }
  }, [user]);
  
  // Process a payment
  const processCardPayment = useCallback(async (paymentMethodId, paymentIntentId) => {
    try {
      setPaymentLoading(true);
      setPaymentError(null);
      
      if (!user) throw new Error("User not authenticated");
      
      // Process payment
      const result = await processPayment({
        paymentIntentId,
        paymentMethodId,
        customerId: user.stripeCustomerId
      });
      
      return { success: true, data: result };
    } catch (err) {
      setPaymentError(err.message);
      return { success: false, error: err.message };
    } finally {
      setPaymentLoading(false);
    }
  }, [user]);
  
  // Load saved payment methods
  const loadPaymentMethods = useCallback(async () => {
    try {
      setPaymentLoading(true);
      setPaymentError(null);
      
      if (!user || !user.stripeCustomerId) {
        setPaymentMethods([]);
        return { success: true, data: [] };
      }
      
      const methods = await getPaymentMethods(user.stripeCustomerId);
      setPaymentMethods(methods);
      
      return { success: true, data: methods };
    } catch (err) {
      setPaymentError(err.message);
      return { success: false, error: err.message };
    } finally {
      setPaymentLoading(false);
    }
  }, [user]);
  
  // Create a generic payment session (crypto or card)
  const createSession = useCallback(async (paymentData = { amount: "$0.001" }) => {
    // If wallet is connected, use crypto payment
    if (walletClient && walletClient.account) {
      return createCryptoSession(paymentData.amount);
    }
    
    // Otherwise use card payment
    return createCardSession(paymentData);
  }, [walletClient, createCryptoSession, createCardSession]);

  return { 
    createSession,
    createCryptoSession,
    createCardSession,
    processCardPayment,
    loadPaymentMethods,
    paymentMethods,
    paymentLoading,
    paymentError
  };
}

