import * as Linking from 'expo-linking';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Pressable,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { WebView } from 'react-native-webview';
import { createPaymentLink, createPremiumPayment } from '../services/api';

const PaymentScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const productId = Number(params.productId);
  const productName = params.productName as string;
  const productPrice = Number(params.productPrice);
  const productDescription = params.productDescription as string;
  const productType = params.productType as string; // Add productType from params

  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
  const [tilopayLinkId, setTilopayLinkId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const initiatePayment = async () => {
    setLoading(true);
    try {
      if (productType === 'SUBSCRIPTION') {
        // Call createPremiumPayment for subscriptions
        const response = await createPremiumPayment();
        setPaymentUrl(response.paymentUrl);
        setTilopayLinkId(response.tilopayLinkId);
      } else {
        // Call createPaymentLink for non-subscription products
        const response = await createPaymentLink(productId, true);
        setPaymentUrl(response.paymentUrl);
        setTilopayLinkId(response.tilopayLinkId);
      }
    } catch (error) {
      Alert.alert('Error', (error as Error).message);
      setLoading(false);
    }
  };

  const handleWebViewNavigation = (navState: { url: string }) => {
  const { url } = navState;
  console.log('WebView navigating to:', url);

  // Handle TiloPay finish URL (for Expo Go testing)
  if (url.includes('app.tilopay.com/admin/finishTiloLink')) {
    console.log('Detected TiloPay finish URL:', url);
    try {
      const { queryParams } = Linking.parse(url);
      console.log('Parsed query params:', queryParams);

      if (queryParams?.code === '1') {
        console.log('Payment successful (code=1). Navigating to home.');
        Alert.alert('Éxito', 'Pago completado con éxito. Redirigiendo a home...');
        try {
          router.replace('/home');
          console.log('Navigation to /home triggered');
        } catch (navError) {
          console.error('Navigation error:', navError);
          Alert.alert('Error', 'No se pudo navegar a la pantalla de inicio');
          router.back();
        }
      } else {
        console.warn('Payment failed or unknown status:', queryParams?.code);
        Alert.alert('Error', 'El pago no se completó correctamente. Código: ' + (queryParams?.code || 'Desconocido'));
        router.back();
      }
    } catch (error) {
      console.error('Error parsing finish URL:', error);
      Alert.alert('Error', 'No se pudo procesar la redirección de pago: ' + (error as Error).message);
      router.back();
    }
    return false;
  }

  // Handle deep link (for development client)
  if (url.startsWith('hirematch://')) {
    console.log('Detected deep link:', url);
    try {
      const { hostname, queryParams } = Linking.parse(url);
      console.log('Parsed deep link - hostname:', hostname, 'queryParams:', queryParams);

      if (hostname === 'payment-result' && queryParams?.code === '1') {
        console.log('Payment successful (deep link). Navigating to home.');
        Alert.alert('Éxito', 'Pago completado con éxito. Redirigiendo a home...');
        try {
          router.replace('/home');
          console.log('Navigation to /home triggered');
        } catch (navError) {
          console.error('Navigation error:', navError);
          Alert.alert('Error', 'No se pudo navegar a la pantalla de inicio');
          router.back();
        }
      } else {
        console.warn('Invalid deep link or payment failed:', hostname, queryParams);
        Alert.alert('Error', 'El pago no se completó correctamente.');
        router.back();
      }
    } catch (error) {
      console.error('Error parsing deep link:', error);
      Alert.alert('Error', 'No se pudo procesar la redirección de pago: ' + (error as Error).message);
      router.back();
    }
    return false;
  }

  return true;
};

  // Si ya tenemos la URL de pago, mostrar el WebView
  if (paymentUrl) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F9FAFB' }} edges={['top']}>
        <View
          style={{
            backgroundColor: 'white',
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderBottomColor: '#E5E7EB',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Text style={{ fontSize: 16, fontWeight: '600', color: '#1F2937' }}>
            Pasarela de Pago Segura
          </Text>
          <Pressable
            onPress={() => {
              Alert.alert(
                'Cancelar Pago',
                '¿Estás seguro de que deseas cancelar?',
                [
                  { text: 'No', style: 'cancel' },
                  {
                    text: 'Sí, cancelar',
                    style: 'destructive',
                    onPress: () => router.back(),
                  },
                ]
              );
            }}
            style={{
              backgroundColor: '#FEE2E2',
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 8,
            }}
          >
            <Text style={{ color: '#DC2626', fontWeight: 'bold', fontSize: 14 }}>
              Cancelar
            </Text>
          </Pressable>
        </View>

        <WebView
          source={{ uri: paymentUrl }}
          onNavigationStateChange={handleWebViewNavigation}
          onShouldStartLoadWithRequest={(request) => {
            if (request.url.startsWith('hirematch://')) {
              handleWebViewNavigation({ url: request.url });
              return false;
            }
            return true;
          }}
          startInLoadingState={true}
          renderLoading={() => (
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: 'white',
              }}
            >
              <ActivityIndicator size="large" color="#3B82F6" />
              <Text style={{ marginTop: 16, color: '#6B7280', fontSize: 16 }}>
                Cargando pasarela de pago...
              </Text>
            </View>
          )}
          style={{ flex: 1 }}
        />
      </SafeAreaView>
    );
  }

  // Pantalla inicial con información del producto
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F9FAFB' }} edges={['top']}>
      {/* Header */}
      <View
        style={{
          backgroundColor: 'white',
          paddingHorizontal: 16,
          paddingVertical: 16,
          borderBottomWidth: 1,
          borderBottomColor: '#E5E7EB',
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Pressable
            onPress={() => router.back()}
            style={{ padding: 8, marginRight: 8 }}
          >
            <Icon name="arrow-back" size={24} color="#1F2937" />
          </Pressable>
          <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#1F2937' }}>
            Confirmar Compra
          </Text>
        </View>
      </View>

      <View style={{ flex: 1, padding: 20, justifyContent: 'center' }}>
        {/* Product Info Card */}
        <View
          style={{
            backgroundColor: 'white',
            borderRadius: 16,
            padding: 24,
            marginBottom: 24,
            elevation: 4,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
          }}
        >
          <View style={{ alignItems: 'center', marginBottom: 20 }}>
            <View
              style={{
                backgroundColor: '#EFF6FF',
                borderRadius: 60,
                padding: 20,
                marginBottom: 16,
              }}
            >
              <Icon name="shopping-bag" size={48} color="#3B82F6" />
            </View>
            <Text
              style={{
                fontSize: 22,
                fontWeight: 'bold',
                color: '#1F2937',
                textAlign: 'center',
                marginBottom: 8,
              }}
            >
              {productName}
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: '#6B7280',
                textAlign: 'center',
              }}
            >
              {productDescription}
            </Text>
          </View>

          <View
            style={{
              borderTopWidth: 1,
              borderTopColor: '#E5E7EB',
              paddingTop: 20,
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 14, color: '#6B7280', marginBottom: 8 }}>
              Total a Pagar
            </Text>
            <Text
              style={{
                fontSize: 40,
                fontWeight: 'bold',
                color: '#3B82F6',
              }}
            >
              ₡{productPrice.toLocaleString()}
            </Text>
          </View>
        </View>

        {/* Security Info */}
        <View
          style={{
            backgroundColor: '#ECFDF5',
            borderRadius: 12,
            padding: 16,
            marginBottom: 24,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Icon name="lock" size={20} color="#059669" style={{ marginRight: 8 }} />
            <Text style={{ flex: 1, fontSize: 13, color: '#047857', lineHeight: 18 }}>
              Pago 100% seguro procesado por TiloPay. Serás redirigido a una
              pasarela de pago segura.
            </Text>
          </View>
        </View>

        {/* Purchase Button */}
        <Pressable
          onPress={initiatePayment}
          disabled={loading}
          style={{
            backgroundColor: loading ? '#9CA3AF' : '#3B82F6',
            paddingVertical: 16,
            borderRadius: 12,
            alignItems: 'center',
            elevation: 4,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.2,
            shadowRadius: 4,
            marginBottom: 16,
          }}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Icon name="payment" size={20} color="white" style={{ marginRight: 8 }} />
              <Text
                style={{
                  color: 'white',
                  fontSize: 18,
                  fontWeight: 'bold',
                }}
              >
                Proceder al Pago
              </Text>
            </View>
          )}
        </Pressable>

        {/* Cancel Button */}
        <Pressable
          onPress={() => router.back()}
          style={{
            paddingVertical: 16,
            alignItems: 'center',
          }}
        >
          <Text style={{ color: '#6B7280', fontSize: 16 }}>Cancelar</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

export default PaymentScreen;