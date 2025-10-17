import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Modal,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { reportarUsuario, TIPOS_REPORTE_USUARIO } from '../services/api';

interface ReportUserModalProps {
  visible: boolean;
  onClose: () => void;
  userId: number;
  userName: string;
}

const ReportUserModal: React.FC<ReportUserModalProps> = ({
  visible,
  onClose,
  userId,
  userName,
}) => {
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = async () => {
    if (!selectedType) {
      Alert.alert('Error', 'Por favor selecciona un motivo');
      return;
    }

    if (details.trim().length === 0) {
      Alert.alert('Error', 'Por favor proporciona detalles adicionales');
      return;
    }

    if (details.trim().length > 500) {
      Alert.alert('Error', 'Los detalles no pueden exceder 500 caracteres');
      return;
    }

    Alert.alert(
      'Confirmar Reporte',
      `¿Estás seguro de que deseas reportar a ${userName}? Esta acción no se puede deshacer.`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Reportar',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              const response = await reportarUsuario(userId, selectedType, details);
              
              setShowSuccess(true);
              
              // Cerrar el modal después de mostrar el éxito
              setTimeout(() => {
                setShowSuccess(false);
                handleClose();
              }, 2000);
            } catch (error) {
              Alert.alert('Error', (error as Error).message);
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleClose = () => {
    setSelectedType(null);
    setDetails('');
    setShowSuccess(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.5)',
          justifyContent: 'flex-end',
        }}
      >
        <Pressable
          style={{ flex: 1 }}
          onPress={handleClose}
        />
        
        <View
          style={{
            backgroundColor: 'white',
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            maxHeight: '85%',
            paddingBottom: 20,
          }}
        >
          {showSuccess ? (
            // Success Screen
            <View
              style={{
                padding: 40,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <View
                style={{
                  backgroundColor: '#D1FAE5',
                  borderRadius: 60,
                  padding: 20,
                  marginBottom: 20,
                }}
              >
                <Icon name="check-circle" size={60} color="#10B981" />
              </View>
              <Text
                style={{
                  fontSize: 24,
                  fontWeight: 'bold',
                  color: '#1F2937',
                  textAlign: 'center',
                  marginBottom: 12,
                }}
              >
                Reporte Enviado
              </Text>
              <Text
                style={{
                  fontSize: 16,
                  color: '#6B7280',
                  textAlign: 'center',
                  lineHeight: 24,
                }}
              >
                Gracias por ayudar a mantener la comunidad segura. Revisaremos tu
                reporte pronto.
              </Text>
            </View>
          ) : (
            <>
              {/* Header */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: 20,
                  borderBottomWidth: 1,
                  borderBottomColor: '#E5E7EB',
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 20,
                      fontWeight: 'bold',
                      color: '#1F2937',
                    }}
                  >
                    Reportar Usuario
                  </Text>
                  <Text style={{ fontSize: 14, color: '#6B7280', marginTop: 4 }}>
                    {userName}
                  </Text>
                </View>
                <Pressable
                  onPress={handleClose}
                  style={{
                    padding: 8,
                    borderRadius: 20,
                    backgroundColor: '#F3F4F6',
                  }}
                >
                  <Icon name="close" size={24} color="#6B7280" />
                </Pressable>
              </View>

              <ScrollView style={{ maxHeight: 500 }}>
                <View style={{ padding: 20 }}>
                  {/* Reason Selection */}
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: 'bold',
                      color: '#1F2937',
                      marginBottom: 12,
                    }}
                  >
                    Motivo del reporte
                  </Text>

                  {TIPOS_REPORTE_USUARIO.map((tipo) => (
                    <Pressable
                      key={tipo.value}
                      onPress={() => setSelectedType(tipo.value)}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        padding: 16,
                        borderRadius: 12,
                        borderWidth: 2,
                        borderColor:
                          selectedType === tipo.value ? '#EF4444' : '#E5E7EB',
                        backgroundColor:
                          selectedType === tipo.value ? '#FEF2F2' : 'white',
                        marginBottom: 12,
                      }}
                    >
                      <View
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: 12,
                          borderWidth: 2,
                          borderColor:
                            selectedType === tipo.value ? '#EF4444' : '#D1D5DB',
                          backgroundColor:
                            selectedType === tipo.value ? '#EF4444' : 'white',
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginRight: 12,
                        }}
                      >
                        {selectedType === tipo.value && (
                          <Icon name="check" size={16} color="white" />
                        )}
                      </View>
                      <Text
                        style={{
                          flex: 1,
                          fontSize: 15,
                          color:
                            selectedType === tipo.value ? '#1F2937' : '#6B7280',
                          fontWeight: selectedType === tipo.value ? '600' : '400',
                        }}
                      >
                        {tipo.label}
                      </Text>
                    </Pressable>
                  ))}

                  {/* Details Input */}
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: 'bold',
                      color: '#1F2937',
                      marginTop: 20,
                      marginBottom: 12,
                    }}
                  >
                    Detalles adicionales *
                  </Text>
                  <TextInput
                    value={details}
                    onChangeText={setDetails}
                    placeholder="Describe el problema con más detalle..."
                    multiline
                    numberOfLines={4}
                    maxLength={500}
                    style={{
                      borderWidth: 1,
                      borderColor: '#D1D5DB',
                      borderRadius: 12,
                      padding: 12,
                      fontSize: 15,
                      color: '#1F2937',
                      textAlignVertical: 'top',
                      minHeight: 100,
                    }}
                  />
                  <Text
                    style={{
                      fontSize: 12,
                      color: '#9CA3AF',
                      marginTop: 6,
                      textAlign: 'right',
                    }}
                  >
                    {details.length}/500
                  </Text>

                  {/* Warning */}
                  <View
                    style={{
                      backgroundColor: '#FEF3C7',
                      borderRadius: 12,
                      padding: 12,
                      flexDirection: 'row',
                      marginTop: 16,
                    }}
                  >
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
                      Los reportes falsos o mal intencionados pueden resultar en
                      acciones contra tu cuenta.
                    </Text>
                  </View>
                </View>
              </ScrollView>

              {/* Actions */}
              <View
                style={{
                  padding: 20,
                  borderTopWidth: 1,
                  borderTopColor: '#E5E7EB',
                }}
              >
                <Pressable
                  onPress={handleSubmit}
                  disabled={loading || !selectedType || details.trim().length === 0}
                  style={{
                    backgroundColor:
                      loading || !selectedType || details.trim().length === 0
                        ? '#9CA3AF'
                        : '#EF4444',
                    paddingVertical: 16,
                    borderRadius: 12,
                    alignItems: 'center',
                    marginBottom: 12,
                  }}
                >
                  {loading ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Icon
                        name="flag"
                        size={20}
                        color="white"
                        style={{ marginRight: 8 }}
                      />
                      <Text
                        style={{
                          color: 'white',
                          fontSize: 16,
                          fontWeight: 'bold',
                        }}
                      >
                        Enviar Reporte
                      </Text>
                    </View>
                  )}
                </Pressable>

                <Pressable
                  onPress={handleClose}
                  style={{
                    paddingVertical: 16,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: '#6B7280', fontSize: 16 }}>Cancelar</Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
};

export default ReportUserModal;