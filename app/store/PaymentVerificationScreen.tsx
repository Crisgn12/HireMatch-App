import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { verifyAndApplyPayment } from '../services/api';

type VerificationStatus = 'verifying' | 'success' | 'failed' | 'error' | 'pending';

const PaymentVerificationScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const tilopayLinkId = params.tilopayLinkId as string;

  const [status, setStatus] = useState<VerificationStatus>('verifying');
  const [message, setMessage] = useState('Verificando tu pago...');
  const [attemptCount, setAttemptCount] = useState(0);
  const maxAttempts = 5;

  useEffect(() => {
    verifyPayment();
  }, []);

  const verifyPayment = async () => {
    try {
      // Esperar un momento inicial para que TiloPay procese
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const response = await verifyAndApplyPayment(tilopayLinkId);

      if (response.status === 'COMPLETED') {
        setStatus('success');
        setMessage('¡Pago completado exitosamente!\n\nTus beneficios han sido aplicados');

        // Esperar 2 segundos y redirigir al home
        setTimeout(() => {
          router.replace('/home');
        }, 2500);
      } else if (response.status === 'FAILED') {
        setStatus('failed');
        setMessage('El pago no pudo ser procesado\n\nIntenta nuevamente');

        setTimeout(() => {
          router.replace('/store');
        }, 3000);
      } else if (response.status === 'PENDING') {
        // Si está pendiente, reintentar
        if (attemptCount < maxAttempts) {
          setMessage(`Procesando pago...\nIntento ${attemptCount + 1} de ${maxAttempts}`);
          setAttemptCount((prev) => prev + 1);
          
          // Esperar 3 segundos antes de reintentar
          setTimeout(() => {
            verifyPayment();
          }, 3000);
        } else {
          setStatus('pending');
          setMessage(
            'El pago está siendo procesado\n\nRecibirás una notificación cuando se complete'
          );

          setTimeout(() => {
            router.replace('/home');
          }, 4000);
        }
      } else {
        setStatus('error');
        setMessage(response.message || 'Ocurrió un error desconocido');

        setTimeout(() => {
          router.replace('/store');
        }, 3000);
      }
    } catch (error) {
      setStatus('error');
      setMessage('Error al verificar el pago\n\nPor favor contacta a soporte');
      console.error('Verification error:', error);

      setTimeout(() => {
        router.replace('/store');
      }, 3000);
    }
  };

  const getIcon = () => {
    switch (status) {
      case 'verifying':
        return <ActivityIndicator size={80} color="#3B82F6" />;
      case 'success':
        return (
          <View
            style={{
              backgroundColor: '#D1FAE5',
              borderRadius: 60,
              padding: 20,
            }}
          >
            <Icon name="check-circle" size={80} color="#10B981" />
          </View>
        );
      case 'failed':
        return (
          <View
            style={{
              backgroundColor: '#FEE2E2',
              borderRadius: 60,
              padding: 20,
            }}
          >
            <Icon name="cancel" size={80} color="#EF4444" />
          </View>
        );
      case 'pending':
        return (
          <View
            style={{
              backgroundColor: '#FEF3C7',
              borderRadius: 60,
              padding: 20,
            }}
          >
            <Icon name="schedule" size={80} color="#F59E0B" />
          </View>
        );
      case 'error':
        return (
          <View
            style={{
              backgroundColor: '#FEE2E2',
              borderRadius: 60,
              padding: 20,
            }}
          >
            <Icon name="error" size={80} color="#EF4444" />
          </View>
        );
      default:
        return null;
    }
  };

  const getBackgroundColor = () => {
    switch (status) {
      case 'success':
        return '#F0FDF4';
      case 'failed':
      case 'error':
        return '#FEF2F2';
      case 'pending':
        return '#FFFBEB';
      default:
        return '#F9FAFB';
    }
  };

  const getProgressText = () => {
    if (status === 'verifying' && attemptCount > 0) {
      return `Verificando... (${attemptCount}/${maxAttempts})`;
    }
    return null;
  };

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: getBackgroundColor(),
      }}
      edges={['top', 'bottom']}
    >
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: 40,
        }}
      >
        {/* Icon/Loader */}
        <View style={{ marginBottom: 32 }}>{getIcon()}</View>

        {/* Message */}
        <Text
          style={{
            fontSize: 20,
            textAlign: 'center',
            color: '#1F2937',
            fontWeight: '600',
            lineHeight: 28,
            marginBottom: 12,
          }}
        >
          {message}
        </Text>

        {/* Progress Text */}
        {getProgressText() && (
          <Text
            style={{
              fontSize: 14,
              color: '#6B7280',
              textAlign: 'center',
              marginTop: 8,
            }}
          >
            {getProgressText()}
          </Text>
        )}

        {/* Additional Info for Pending */}
        {status === 'pending' && (
          <View
            style={{
              backgroundColor: 'white',
              borderRadius: 12,
              padding: 16,
              marginTop: 24,
              borderWidth: 1,
              borderColor: '#FDE68A',
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
              <Icon
                name="info"
                size={20}
                color="#F59E0B"
                style={{ marginRight: 12, marginTop: 2 }}
              />
              <Text
                style={{
                  flex: 1,
                  fontSize: 13,
                  color: '#92400E',
                  lineHeight: 18,
                }}
              >
                Tu pago está siendo procesado. Los beneficios se aplicarán
                automáticamente una vez confirmado.
              </Text>
            </View>
          </View>
        )}

        {/* Success Details */}
        {status === 'success' && (
          <View
            style={{
              backgroundColor: 'white',
              borderRadius: 12,
              padding: 16,
              marginTop: 24,
              width: '100%',
              borderWidth: 2,
              borderColor: '#D1FAE5',
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <Icon name="check-circle" size={20} color="#10B981" />
              <Text
                style={{
                  marginLeft: 8,
                  fontSize: 14,
                  fontWeight: 'bold',
                  color: '#065F46',
                }}
              >
                Beneficios Aplicados
              </Text>
            </View>
            <Text style={{ fontSize: 13, color: '#047857', lineHeight: 18 }}>
              Ya puedes empezar a usar tus nuevos likes y superlikes. ¡Mucha suerte
              en tu búsqueda de empleo!
            </Text>
          </View>
        )}
      </View>

      {/* Footer Info */}
      {status !== 'verifying' && (
        <View
          style={{
            paddingHorizontal: 20,
            paddingBottom: 20,
          }}
        >
          <Text
            style={{
              fontSize: 12,
              color: '#9CA3AF',
              textAlign: 'center',
            }}
          >
            Redirigiendo en unos segundos...
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
};

export default PaymentVerificationScreen;