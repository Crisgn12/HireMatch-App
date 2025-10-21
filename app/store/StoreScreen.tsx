import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getProducts, getUserStats, type Product, type UserStats } from '../services/api';

const StoreScreen = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [userStats, setUserStats] = useState<UserStats | null>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [error, setError] = useState<string | null>(null);

    const loadData = useCallback(async () => {
        try {
            setError(null);
            const [stats, productsData] = await Promise.all([
                getUserStats(),
                getProducts(),
            ]);
            setUserStats(stats);
            setProducts(productsData);
        } catch (err) {
            setError((err as Error).message);
            Alert.alert('Error', 'No se pudieron cargar los productos');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [loadData])
    );

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        loadData();
    }, [loadData]);

    const handlePurchase = (product: Product) => {
        router.push({
            pathname: '/payment',
            params: {
                productId: product.id,
                productName: product.name,
                productPrice: product.price,
                productDescription: product.description,
                productType: product.type,
            },
        });
    };

    const renderProductCard = (product: Product) => {
        const isSubscription = product.type === 'SUBSCRIPTION';
        const isLikes = product.type === 'LIKE_PACKAGE';
        const isSuperLikes = product.type === 'SUPERLIKE_PACKAGE';

        let icon = 'shopping-bag';
        let iconColor = '#3B82F6';
        let badgeColor = '#3B82F6';

        if (isLikes) {
            icon = 'favorite';
            iconColor = '#EF4444';
            badgeColor = '#EF4444';
        } else if (isSuperLikes) {
            icon = 'star';
            iconColor = '#F59E0B';
            badgeColor = '#F59E0B';
        } else if (isSubscription) {
            icon = 'workspace-premium';
            iconColor = '#8B5CF6';
            badgeColor = '#8B5CF6';
        }

        return (
            <Pressable
                key={product.id}
                onPress={() => handlePurchase(product)}
                style={{
                    backgroundColor: 'white',
                    borderRadius: 16,
                    padding: 20,
                    marginBottom: 16,
                    elevation: 4,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 8,
                    borderWidth: product.destacado ? 3 : 0,
                    borderColor: product.destacado ? badgeColor : 'transparent',
                }}
            >
                {product.destacado && (
                    <View
                        style={{
                            position: 'absolute',
                            top: -12,
                            left: 20,
                            backgroundColor: badgeColor,
                            paddingHorizontal: 12,
                            paddingVertical: 4,
                            borderRadius: 12,
                        }}
                    >
                        <Text
                            style={{
                                color: 'white',
                                fontSize: 12,
                                fontWeight: 'bold',
                            }}
                        >
                            MÁS POPULAR
                        </Text>
                    </View>
                )}

                <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                    <View
                        style={{
                            backgroundColor: `${iconColor}15`,
                            borderRadius: 12,
                            padding: 12,
                            marginRight: 16,
                        }}
                    >
                        <Icon name={icon} size={32} color={iconColor} />
                    </View>

                    <View style={{ flex: 1 }}>
                        <Text
                            style={{
                                fontSize: 18,
                                fontWeight: 'bold',
                                color: '#1F2937',
                                marginBottom: 4,
                            }}
                        >
                            {product.name}
                        </Text>

                        <Text
                            style={{
                                fontSize: 14,
                                color: '#6B7280',
                                marginBottom: 12,
                            }}
                        >
                            {product.description}
                        </Text>

                        {product.quantity && (
                            <View
                                style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    marginBottom: 8,
                                }}
                            >
                                <Icon name="add-circle" size={16} color={badgeColor} />
                                <Text
                                    style={{
                                        marginLeft: 6,
                                        fontSize: 14,
                                        color: '#374151',
                                        fontWeight: '600',
                                    }}
                                >
                                    {product.quantity} {isLikes ? 'Likes' : 'Super Likes'}
                                </Text>
                            </View>
                        )}

                        {product.durationInDays && (
                            <View
                                style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    marginBottom: 8,
                                }}
                            >
                                <Icon name="calendar-today" size={16} color={badgeColor} />
                                <Text
                                    style={{
                                        marginLeft: 6,
                                        fontSize: 14,
                                        color: '#374151',
                                        fontWeight: '600',
                                    }}
                                >
                                    {product.durationInDays} días
                                </Text>
                            </View>
                        )}

                        <View
                            style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginTop: 8,
                            }}
                        >
                            <Text
                                style={{
                                    fontSize: 24,
                                    fontWeight: 'bold',
                                    color: badgeColor,
                                }}
                            >
                                ₡{product.price}
                            </Text>

                            <View
                                style={{
                                    backgroundColor: badgeColor,
                                    paddingHorizontal: 16,
                                    paddingVertical: 8,
                                    borderRadius: 20,
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                }}
                            >
                                <Text
                                    style={{
                                        color: 'white',
                                        fontWeight: 'bold',
                                        fontSize: 14,
                                        marginRight: 4,
                                    }}
                                >
                                    Comprar
                                </Text>
                                <Icon name="arrow-forward" size={16} color="white" />
                            </View>
                        </View>
                    </View>
                </View>
            </Pressable>
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color="#3B82F6" />
                    <Text style={{ marginTop: 16, color: '#6B7280', fontSize: 16 }}>
                        Cargando tienda...
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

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
                    elevation: 2,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.05,
                    shadowRadius: 2,
                }}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Pressable
                        onPress={() => router.back()}
                        style={{
                            padding: 8,
                            marginRight: 8,
                        }}
                    >
                        <Icon name="arrow-back" size={24} color="#1F2937" />
                    </Pressable>

                    <View style={{ flex: 1 }}>
                        <Text
                            style={{
                                fontSize: 24,
                                fontWeight: 'bold',
                                color: '#1F2937',
                            }}
                        >
                            Tienda
                        </Text>
                        <Text style={{ fontSize: 14, color: '#6B7280', marginTop: 2 }}>
                            Potencia tu búsqueda de empleo
                        </Text>
                    </View>

                    <Icon name="store" size={28} color="#10B981" />
                </View>
            </View>

            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ padding: 16 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {/* Stats Card */}
                {userStats && (
                    <View
                        style={{
                            backgroundColor: 'white',
                            borderRadius: 16,
                            padding: 20,
                            marginBottom: 24,
                            elevation: 4,
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 2 },
                            shadowOpacity: 0.1,
                            shadowRadius: 8,
                        }}
                    >
                        <Text
                            style={{
                                fontSize: 16,
                                fontWeight: 'bold',
                                color: '#1F2937',
                                marginBottom: 16,
                            }}
                        >
                            Tu Balance Actual
                        </Text>

                        <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
                            <View style={{ alignItems: 'center' }}>
                                <View
                                    style={{
                                        backgroundColor: '#FEE2E2',
                                        borderRadius: 12,
                                        padding: 12,
                                        marginBottom: 8,
                                    }}
                                >
                                    <Icon name="favorite" size={24} color="#EF4444" />
                                </View>
                                <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#1F2937' }}>
                                    {userStats.suscripcionActiva ? '∞' : userStats.likesDisponibles}
                                </Text>
                                <Text style={{ fontSize: 12, color: '#6B7280' }}>Likes</Text>
                            </View>

                            <View style={{ alignItems: 'center' }}>
                                <View
                                    style={{
                                        backgroundColor: '#FEF3C7',
                                        borderRadius: 12,
                                        padding: 12,
                                        marginBottom: 8,
                                    }}
                                >
                                    <Icon name="star" size={24} color="#F59E0B" />
                                </View>
                                <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#1F2937' }}>
                                    {userStats.superlikesDisponibles}
                                </Text>
                                <Text style={{ fontSize: 12, color: '#6B7280' }}>Super Likes</Text>
                            </View>

                            <View style={{ alignItems: 'center' }}>
                                <View
                                    style={{
                                        backgroundColor: userStats.suscripcionActiva ? '#E9D5FF' : '#F3F4F6',
                                        borderRadius: 12,
                                        padding: 12,
                                        marginBottom: 8,
                                    }}
                                >
                                    <Icon
                                        name="workspace-premium"
                                        size={24}
                                        color={userStats.suscripcionActiva ? '#8B5CF6' : '#9CA3AF'}
                                    />
                                </View>
                                <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#1F2937' }}>
                                    {userStats.suscripcionActiva ? 'Premium' : 'Free'}
                                </Text>
                                <Text style={{ fontSize: 12, color: '#6B7280' }}>Plan</Text>
                            </View>
                        </View>
                    </View>
                )}

                {/* Products Section */}
                <View style={{ marginBottom: 16 }}>
                    <Text
                        style={{
                            fontSize: 20,
                            fontWeight: 'bold',
                            color: '#1F2937',
                            marginBottom: 16,
                        }}
                    >
                        Productos Disponibles
                    </Text>

                    {products.length === 0 ? (
                        <View
                            style={{
                                backgroundColor: 'white',
                                borderRadius: 16,
                                padding: 40,
                                alignItems: 'center',
                            }}
                        >
                            <Icon name="shopping-cart" size={48} color="#D1D5DB" />
                            <Text style={{ marginTop: 16, color: '#6B7280', fontSize: 16 }}>
                                No hay productos disponibles
                            </Text>
                        </View>
                    ) : (
                        products.map(renderProductCard)
                    )}
                </View>

                {/* Info Section */}
                <View
                    style={{
                        backgroundColor: '#EFF6FF',
                        borderRadius: 16,
                        padding: 16,
                        marginTop: 8,
                        marginBottom: 24,
                    }}
                >
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                        <Icon name="info" size={24} color="#3B82F6" style={{ marginRight: 12 }} />
                        <View style={{ flex: 1 }}>
                            <Text
                                style={{
                                    fontSize: 14,
                                    fontWeight: 'bold',
                                    color: '#1E40AF',
                                    marginBottom: 8,
                                }}
                            >
                                Información de Pago
                            </Text>
                            <Text style={{ fontSize: 13, color: '#1E40AF', lineHeight: 20 }}>
                                • Pagos seguros procesados por TiloPay{'\n'}
                                • Los beneficios se aplican inmediatamente{'\n'}
                                • Aceptamos tarjetas de crédito y débito{'\n'}
                                • Soporte disponible 24/7
                            </Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default StoreScreen;