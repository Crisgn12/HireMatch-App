import { Picker } from '@react-native-picker/picker';
import { useFocusEffect, useNavigation, useRouter } from 'expo-router';
import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Dimensions, Modal, Pressable, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { RefreshControl, ScrollView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Swiper, type SwiperCardRefType } from 'rn-swiper-list';
import JobOfferCard from '../components/JobOfferCard';
import SearchBar from '../components/SearchBar';
import {
  busquedaAvanzada,
  busquedaRapida,
  getJobOffers,
  getUserStats,
  guardarBusquedaReciente,
  likeJobOffer,
  obtenerBusquedasRecientes,
  obtenerSugerenciasBusqueda,
  rejectJobOffer,
  superLikeJobOffer,
  type BuscarOfertaResponse,
} from '../services/api';

const { width, height } = Dimensions.get('window');

interface JobOffer {
  id: number;
  titulo: string;
  empresaNombre: string;
  ubicacion: string;
  tipoTrabajo: string;
  tipoContrato: string;
  nivelExperiencia: string;
  salarioFormateado: string;
  tiempoPublicacion: string;
  etiquetas?: string[];
  urgente?: boolean;
  destacada?: boolean;
  mostrarSalario?: boolean;
  areaTrabajo?: string;
}

interface FiltrosAvanzados {
  ubicacion?: string;
  tipoTrabajo?: 'REMOTO' | 'PRESENCIAL' | 'HIBRIDO';
  nivelExperiencia?: 'JUNIOR' | 'MID' | 'SENIOR' | 'LEAD';
  areaTrabajo?: string;
  empresaId?: number;
  urgente?: boolean;
  destacada?: boolean;
  salarioMinimo?: number;
  salarioMaximo?: number;
}

const Home = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const swiperRef = useRef<SwiperCardRefType>(null);
  const [likes, setLikes] = useState<number>(0);
  const [superLikes, setSuperLikes] = useState<number>(0);
  const [suscripcionActiva, setSuscripcionActiva] = useState<boolean>(false);
  const [jobOffers, setJobOffers] = useState<JobOffer[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  
  // Estados para búsqueda
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMoreResults, setHasMoreResults] = useState(true);

  // Estados para filtros avanzados
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [filtros, setFiltros] = useState<FiltrosAvanzados>({});
  // Fetch all data for the Home screen
  const fetchHomeData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch user stats
      const stats = await getUserStats();
      console.log('User stats:', stats);
      setLikes(stats.likesDisponibles);
      setSuperLikes(stats.superlikesDisponibles);
      setSuscripcionActiva(stats.suscripcionActiva);

      // Fetch job offers
      const jobResponse = await getJobOffers();
      setJobOffers(jobResponse.content || []);
      setCurrentIndex(0);

      // Fetch search suggestions
      const [apiSuggestions, recentSearches] = await Promise.all([
        obtenerSugerenciasBusqueda(),
        obtenerBusquedasRecientes(),
      ]);
      setSuggestions([...recentSearches, ...apiSuggestions]);
    } catch (err) {
      console.error('Error fetching home data:', err);
      setError((err as Error).message || 'Error al cargar los datos');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Fetch data when the screen is focused
  useFocusEffect(
    useCallback(() => {
      fetchHomeData();
    }, [fetchHomeData])
  );

  // Manual refresh handler
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchHomeData();
  }, [fetchHomeData]);

  // Configurar el header dinámicamente
  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: "HireMatch",
      headerTitleStyle: {
        fontFamily: "Poppins-Bold",
        fontSize: 22,
        color: "#1F2937",
      },
      headerTitleAlign: 'center',
      headerStyle: {
        backgroundColor: '#ffffff',
        elevation: 4,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      headerLeft: () => (
        <View style={{ marginLeft: 16 }}>
          <Pressable
            onPress={() => router.push("/store")}
            style={{
              backgroundColor: '#10B981',
              borderRadius: 25,
              paddingHorizontal: 12,
              paddingVertical: 6,
              flexDirection: 'row',
              alignItems: 'center',
              elevation: 6,
              shadowOffset: { width: 0, height: 3 },
              shadowOpacity: 0.2,
              shadowRadius: 6,
            }}
          >
            <Icon name="store" size={18} color="white" />
            <Text style={{
              color: 'white',
              fontSize: 12,
              fontWeight: 'bold',
              marginLeft: 4
            }}>Tienda</Text>
          </Pressable>
        </View>
      ),
      headerRight: () => (
        <View style={{ 
          flexDirection: 'row', 
          marginRight: 8,
          gap: 8
        }}>
          {/* Likes */}
          <View style={{
            backgroundColor: 'white',
            borderRadius: 20,
            paddingHorizontal: 10,
            paddingVertical: 6,
            flexDirection: 'row',
            alignItems: 'center',
            borderWidth: 2,
            borderColor: '#FEE2E2',
            elevation: 4,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            minWidth: 55,
            justifyContent: 'center',
          }}>
            <Icon name="favorite" size={14} color="#EF4444" />
            <Text style={{
              marginLeft: 4,
              fontSize: 12,
              fontWeight: 'bold',
              color: '#374151'
            }}>{suscripcionActiva ? '∞' : likes}</Text>
          </View>
          
          {/* Super Likes */}
          <View style={{
            backgroundColor: '#F59E0B',
            borderRadius: 20,
            paddingHorizontal: 10,
            paddingVertical: 6,
            flexDirection: 'row',
            alignItems: 'center',
            borderWidth: 2,
            borderColor: '#FEF3C7',
            elevation: 4,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.15,
            shadowRadius: 4,
            minWidth: 55,
            justifyContent: 'center',
          }}>
            <Icon name="star" size={14} color="white" />
            <Text style={{
              marginLeft: 3,
              fontSize: 12,
              fontWeight: 'bold',
              color: 'white'
            }}>{superLikes}</Text>
          </View>
        </View>
      ),
    });
  }, [navigation, likes, superLikes, suscripcionActiva, router]);

  // Manejar búsqueda
  const handleSearch = async (text: string) => {
    if (!text.trim()) {
      handleClearSearch();
      return;
    }

    setSearchQuery(text);
    setIsSearchMode(true);
    setLoading(true);
    setCurrentPage(0);

    try {
      await guardarBusquedaReciente(text);
      const response: BuscarOfertaResponse = await busquedaRapida(text, 0, 20);
      
      setJobOffers(response.content || []);
      setCurrentIndex(0);
      setHasMoreResults(!response.last);
      setError(null);
    } catch (err) {
      setError((err as Error).message || 'Error al buscar ofertas');
      setJobOffers([]);
    } finally {
      setLoading(false);
    }
  };

  // Limpiar búsqueda y volver al modo normal
  const handleClearSearch = () => {
    setSearchQuery('');
    setIsSearchMode(false);
    setCurrentPage(0);
    setHasMoreResults(true);
    fetchHomeData();
  };

  // Manejar filtros avanzados
  const handleApplyFilters = async () => {
    setFilterModalVisible(false);
    setIsSearchMode(true);
    setLoading(true);
    setCurrentPage(0);

    try {
      const response = await busquedaAvanzada(filtros, 0, 20);
      setJobOffers(response.content || []);
      setCurrentIndex(0);
      setHasMoreResults(!response.last);
      setError(null);
    } catch (err) {
      setError((err as Error).message || 'Error al aplicar filtros');
      setJobOffers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof FiltrosAvanzados, value: any) => {
    setFiltros((prev) => ({ ...prev, [field]: value }));
  };

  const handleResetFilters = () => {
    setFiltros({});
  };

  const handleSwipedRight = async (index: number) => {
    const job = jobOffers[index];
    if (!job) return;
    
    try {
      await likeJobOffer(job.id);
      if (!suscripcionActiva) {
        setLikes(prev => Math.max(0, prev - 1));
      }
      setCurrentIndex(index + 1);
    } catch (error) {
      console.error('Error al dar like:', error);
    }
  };

  const handleSwipedLeft = async (index: number) => {
    const job = jobOffers[index];
    if (!job) return;
    
    try {
      await rejectJobOffer(job.id);
      setCurrentIndex(index + 1);
    } catch (error) {
      console.error('Error al rechazar la oferta:', error);
    }
  };

  const handleSwipedTop = async (index: number) => {
    const job = jobOffers[index];
    if (!job) return;

    try {
      await superLikeJobOffer(job.id);
      setSuperLikes(prev => Math.max(0, prev - 1));
      setCurrentIndex(prev => prev + 1);
    } catch (error) {
      const errorMessage = (error as Error).message;
      console.error('Error al dar super like:', errorMessage);
      if (errorMessage.includes('Límite diario de superlikes')) {
        router.push('/store');
      }
    }
  };

  const handleLike = useCallback(() => {
    if ((suscripcionActiva || likes > 0) && swiperRef.current && currentIndex < jobOffers.length) {
      swiperRef.current.swipeRight();
    }
  }, [suscripcionActiva, likes, currentIndex, jobOffers.length]);

  const handleSuperLike = useCallback(async () => {
    if (superLikes > 0 && swiperRef.current && currentIndex < jobOffers.length) {
      swiperRef.current.swipeTop();
    }
  }, [superLikes, currentIndex, jobOffers.length]);

  const handleReject = useCallback(() => {
    if (swiperRef.current && currentIndex < jobOffers.length) {
      swiperRef.current.swipeLeft();
    }
  }, [currentIndex, jobOffers.length]);

  const OverlayLabelRight = useCallback(() => {
    return (
      <View style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        paddingTop: 60,
        paddingLeft: 30,
      }}>
        <View style={{
          backgroundColor: '#10B981',
          paddingHorizontal: 20,
          paddingVertical: 10,
          borderRadius: 10,
          transform: [{ rotate: '-30deg' }]
        }}>
          <Text style={{ 
            color: 'white', 
            fontWeight: 'bold', 
            fontSize: 24,
            textAlign: 'center'
          }}>LIKE</Text>
        </View>
      </View>
    );
  }, []);

  const OverlayLabelLeft = useCallback(() => {
    return (
      <View style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        justifyContent: 'flex-start',
        alignItems: 'flex-end',
        paddingTop: 60,
        paddingRight: 30,
      }}>
        <View style={{
          backgroundColor: '#EF4444',
          paddingHorizontal: 20,
          paddingVertical: 10,
          borderRadius: 10,
          transform: [{ rotate: '30deg' }]
        }}>
          <Text style={{ 
            color: 'white', 
            fontWeight: 'bold', 
            fontSize: 24,
            textAlign: 'center'
          }}>DISLIKE</Text>
        </View>
      </View>
    );
  }, []);

  const OverlayLabelTop = useCallback(() => {
    return (
      <View style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(245, 158, 11, 0.2)',
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 120,
      }}>
        <View style={{
          backgroundColor: '#F59E0B',
          paddingHorizontal: 15,
          paddingVertical: 8,
          borderRadius: 10,
        }}>
          <Text style={{ 
            color: 'white', 
            fontWeight: 'bold', 
            fontSize: 20,
            textAlign: 'center'
          }}>SUPER LIKE</Text>
        </View>
      </View>
    );
  }, []);

  const renderCard = useCallback((job: JobOffer, index: number) => {
    if (!job) {
      return (
        <View style={{
          width: width * 0.9,
          height: height * 0.65,
          backgroundColor: '#F3F4F6',
          borderRadius: 24,
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <Text>Cargando siguiente oferta...</Text>
        </View>
      );
    }
    
    return (
      <JobOfferCard
        job={job}
        likes={likes}
        superLikes={superLikes}
        suscripcionActiva={suscripcionActiva}
        onLike={handleLike}
        onSuperLike={handleSuperLike}
        onReject={handleReject}
      />
    );
  }, [likes, superLikes, suscripcionActiva, handleLike, handleSuperLike, handleReject]);

  if (loading && !refreshing) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <Icon name="autorenew" size={40} color="#3B82F6" />
        <Text className="text-gray-700 text-lg font-poppins mt-2">
          {isSearchMode ? 'Buscando ofertas...' : 'Cargando ofertas...'}
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <Icon name="error-outline" size={48} color="#EF4444" />
        <Text className="text-red-500 font-poppins mt-4">{error}</Text>
        <Pressable
          onPress={isSearchMode ? handleClearSearch : fetchHomeData}
          style={{
            backgroundColor: '#3B82F6',
            paddingHorizontal: 24,
            paddingVertical: 12,
            borderRadius: 12,
            marginTop: 16,
          }}
        >
          <Text style={{ 
            color: 'white', 
            fontWeight: 'bold' 
          }}>
            {isSearchMode ? 'Volver a inicio' : 'Reintentar'}
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ 
      flex: 1, 
      backgroundColor: '#F8FAFC' 
    }}
      edges={['right', 'left', 'bottom']}>
      
      {/* Search Bar with Filter Button */}
      <View className="flex-row items-center px-4 mt-2">
        <View className="flex-1">
          <SearchBar
            onSearch={handleSearch}
            onClear={handleClearSearch}
            placeholder="Buscar ofertas laborales..."
            suggestions={suggestions}
          />
        </View>
        <TouchableOpacity
          onPress={() => setFilterModalVisible(true)}
          className="ml-2 bg-gray-200 rounded-full p-2"
        >
          <Icon name="tune" size={24} color="#3B82F6" />
        </TouchableOpacity>
      </View>

      {/* Search Results Badge */}
      {isSearchMode && jobOffers.length > 0 && (
        <View style={{
          paddingHorizontal: 16,
          paddingVertical: 8,
          backgroundColor: 'white',
          borderBottomWidth: 1,
          borderBottomColor: '#E5E7EB',
        }}>
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Icon name="search" size={18} color="#6B7280" />
              <Text style={{
                marginLeft: 8,
                fontSize: 14,
                color: '#374151',
                fontFamily: 'Poppins-Regular',
              }}>
                Resultados para "{searchQuery}"
              </Text>
            </View>
            <Pressable
              onPress={handleClearSearch}
              style={{
                backgroundColor: '#F3F4F6',
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 8,
              }}
            >
              <Text style={{
                fontSize: 12,
                color: '#6B7280',
                fontWeight: '600',
              }}>
                Limpiar
              </Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Low Balance Warning */}
      {(!suscripcionActiva && likes === 0 && superLikes === 0) && (
        <View style={{
          position: 'absolute',
          top: isSearchMode ? 70 : 10,
          left: 16,
          right: 16,
          backgroundColor: '#FEE2E2',
          borderWidth: 2,
          borderColor: '#FCA5A5',
          borderRadius: 16,
          padding: 16,
          flexDirection: 'row',
          alignItems: 'center',
          zIndex: 30,
          elevation: 12,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.2,
          shadowRadius: 8,
        }}>
          <View style={{
            backgroundColor: '#EF4444',
            borderRadius: 20,
            padding: 8,
            marginRight: 12
          }}>
            <Icon name="warning" size={20} color="white" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{
              color: '#991B1B',
              fontWeight: 'bold',
              fontSize: 14
            }}>
              ¡Se te acabaron los likes!
            </Text>
            <Text style={{
              color: '#DC2626',
              fontSize: 12,
              marginTop: 4
            }}>
              Visita la tienda para comprar más y seguir aplicando
            </Text>
          </View>
          <Pressable 
            onPress={() => router.push("/store")}
            style={{
              backgroundColor: '#EF4444',
              borderRadius: 20,
              paddingHorizontal: 12,
              paddingVertical: 4
            }}
          >
            <Text style={{
              color: 'white',
              fontWeight: 'bold',
              fontSize: 12
            }}>Ir</Text>
          </Pressable>
        </View>
      )}

      {/* Main Card Area */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: 20,
        }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {jobOffers.length > 0 && currentIndex < jobOffers.length ? (
          <Swiper
            ref={swiperRef}
            data={jobOffers}
            renderCard={renderCard}
            onSwipeRight={handleSwipedRight}
            onSwipeLeft={handleSwipedLeft}
            onSwipeTop={handleSwipedTop}
            onIndexChange={setCurrentIndex}
            disableRightSwipe={!suscripcionActiva && likes <= 0}
            disableTopSwipe={superLikes <= 0}
            OverlayLabelRight={OverlayLabelRight}
            OverlayLabelLeft={OverlayLabelLeft}
            OverlayLabelTop={OverlayLabelTop}
            cardStyle={{
              width: width * 0.9,
              height: height * 0.65,
              borderRadius: 24,
              elevation: 8,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.15,
              shadowRadius: 8,
            }}
            overlayLabelContainerStyle={{
              borderRadius: 24,
            }}
            prerenderItems={3}
            loop={false}
            translateXRange={[-width / 2, 0, width / 2]}
            translateYRange={[-height / 2, 0, height / 2]}
            rotateInputRange={[-width / 3, 0, width / 3]}
            rotateOutputRange={[-Math.PI / 20, 0, Math.PI / 20]}
            swipeVelocityThreshold={800}
            inputOverlayLabelTopOpacityRange={[0, -height / 4]}
            outputOverlayLabelTopOpacityRange={[0, 1]}
            inputOverlayLabelRightOpacityRange={[0, width / 4]}
            outputOverlayLabelRightOpacityRange={[0, 1]}
            inputOverlayLabelLeftOpacityRange={[0, -width / 4]}
            outputOverlayLabelLeftOpacityRange={[0, 1]}
            swipeTopSpringConfig={{
              damping: 20,
              stiffness: 300,
              mass: 1,
              overshootClamping: false,
              restDisplacementThreshold: 0.01,
              restSpeedThreshold: 2,
            }}
            swipeRightSpringConfig={{
              damping: 20,
              stiffness: 300,
              mass: 1,
            }}
            swipeLeftSpringConfig={{
              damping: 20,
              stiffness: 300,
              mass: 1,
            }}
          />
        ) : (
          <View style={{
            width: width * 0.9,
            height: height * 0.65,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'white',
            borderRadius: 24,
          }}>
            <Icon 
              name={isSearchMode ? "search-off" : "check-circle"} 
              size={60} 
              color={isSearchMode ? "#9CA3AF" : "#10B981"} 
            />
            <Text className="text-gray-600 text-center text-lg font-poppins mt-4">
              {isSearchMode 
                ? 'No se encontraron ofertas' 
                : '¡Has visto todas las ofertas disponibles!'}
            </Text>
            <Text className="text-gray-500 text-center text-sm font-poppins mt-2 px-8">
              {isSearchMode
                ? `No hay resultados para "${searchQuery}". Intenta con otros términos.`
                : 'Vuelve más tarde para ver nuevas oportunidades'}
            </Text>
            {isSearchMode && (
              <Pressable
                onPress={handleClearSearch}
                style={{
                  backgroundColor: '#3B82F6',
                  paddingHorizontal: 24,
                  paddingVertical: 12,
                  borderRadius: 12,
                  marginTop: 16,
                }}
              >
                <Text style={{ 
                  color: 'white', 
                  fontWeight: 'bold' 
                }}>
                  Ver todas las ofertas
                </Text>
              </Pressable>
            )}
          </View>
        )}
      </ScrollView>

      {/* Achievement/Match Notification Area */}
      <View style={{
        position: 'absolute',
        top: 80,
        left: 16,
        right: 16,
        pointerEvents: 'none',
        zIndex: 20
      }}>
        {/* Placeholder for match notifications, achievements, etc. */}
      </View>

      {/* Modal de Filtros Avanzados */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={filterModalVisible}
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="bg-white rounded-2xl p-6 w-11/12 h-5/6 max-w-md">
            <Text style={{ fontFamily: 'Poppins-SemiBold' }} className="text-xl text-primary text-center mb-4">
              Filtros Avanzados
            </Text>
            <ScrollView>
              <View className="mb-4">
                <Text style={{ fontFamily: 'Poppins-SemiBold' }} className="text-gray-700 text-sm mb-1">
                  Ubicación
                </Text>
                <TextInput
                  style={{ fontFamily: 'Poppins-Regular' }}
                  className="border border-gray-300 rounded-lg p-2 text-gray-600"
                  value={filtros.ubicacion || ''}
                  onChangeText={(text) => handleInputChange('ubicacion', text)}
                />
              </View>
              <View className="mb-4">
                <Text style={{ fontFamily: 'Poppins-SemiBold' }} className="text-gray-700 text-sm mb-1">
                  Tipo de Trabajo
                </Text>
                <View className="border border-gray-300 rounded-lg p-2 bg-white">
                  <Picker
                    selectedValue={filtros.tipoTrabajo || ''}
                    onValueChange={(value) => handleInputChange('tipoTrabajo', value)}
                    style={{ fontFamily: 'Poppins-Regular', color: '#4B5563' }}
                  >
                    <Picker.Item label="Todos" value="" />
                    <Picker.Item label="Remoto" value="REMOTO" />
                    <Picker.Item label="Presencial" value="PRESENCIAL" />
                    <Picker.Item label="Híbrido" value="HIBRIDO" />
                  </Picker>
                </View>
              </View>
              <View className="mb-4">
                <Text style={{ fontFamily: 'Poppins-SemiBold' }} className="text-gray-700 text-sm mb-1">
                  Nivel de Experiencia
                </Text>
                <View className="border border-gray-300 rounded-lg p-2 bg-white">
                  <Picker
                    selectedValue={filtros.nivelExperiencia || ''}
                    onValueChange={(value) => handleInputChange('nivelExperiencia', value)}
                    style={{ fontFamily: 'Poppins-Regular', color: '#4B5563' }}
                  >
                    <Picker.Item label="Todos" value="" />
                    <Picker.Item label="Junior" value="JUNIOR" />
                    <Picker.Item label="Mid" value="MID" />
                    <Picker.Item label="Senior" value="SENIOR" />
                    <Picker.Item label="Lead" value="LEAD" />
                  </Picker>
                </View>
              </View>
              <View className="mb-4">
                <Text style={{ fontFamily: 'Poppins-SemiBold' }} className="text-gray-700 text-sm mb-1">
                  Área de Trabajo
                </Text>
                <TextInput
                  style={{ fontFamily: 'Poppins-Regular' }}
                  className="border border-gray-300 rounded-lg p-2 text-gray-600"
                  value={filtros.areaTrabajo || ''}
                  onChangeText={(text) => handleInputChange('areaTrabajo', text)}
                />
              </View>
              <View className="mb-4 flex-row justify-between items-center">
                <Text style={{ fontFamily: 'Poppins-SemiBold' }} className="text-gray-700 text-sm">
                  Urgente
                </Text>
                <Switch
                  value={filtros.urgente || false}
                  onValueChange={(value) => handleInputChange('urgente', value)}
                  trackColor={{ false: '#E5E7EB', true: '#1E40AF' }}
                  thumbColor={filtros.urgente ? '#ffffff' : '#f4f3f4'}
                />
              </View>
              <View className="mb-4 flex-row justify-between items-center">
                <Text style={{ fontFamily: 'Poppins-SemiBold' }} className="text-gray-700 text-sm">
                  Destacada
                </Text>
                <Switch
                  value={filtros.destacada || false}
                  onValueChange={(value) => handleInputChange('destacada', value)}
                  trackColor={{ false: '#E5E7EB', true: '#1E40AF' }}
                  thumbColor={filtros.destacada ? '#ffffff' : '#f4f3f4'}
                />
              </View>
              <View className="mb-4">
                <Text style={{ fontFamily: 'Poppins-SemiBold' }} className="text-gray-700 text-sm mb-1">
                  Salario Mínimo
                </Text>
                <TextInput
                  style={{ fontFamily: 'Poppins-Regular' }}
                  className="border border-gray-300 rounded-lg p-2 text-gray-600"
                  value={filtros.salarioMinimo?.toString() || ''}
                  onChangeText={(text) => handleInputChange('salarioMinimo', parseFloat(text) || undefined)}
                  keyboardType="numeric"
                />
              </View>
              <View className="mb-4">
                <Text style={{ fontFamily: 'Poppins-SemiBold' }} className="text-gray-700 text-sm mb-1">
                  Salario Máximo
                </Text>
                <TextInput
                  style={{ fontFamily: 'Poppins-Regular' }}
                  className="border border-gray-300 rounded-lg p-2 text-gray-600"
                  value={filtros.salarioMaximo?.toString() || ''}
                  onChangeText={(text) => handleInputChange('salarioMaximo', parseFloat(text) || undefined)}
                  keyboardType="numeric"
                />
              </View>
            </ScrollView>
            <View className="flex-row justify-between mt-4">
              <TouchableOpacity
                onPress={handleResetFilters}
                className="bg-gray-200 rounded-full px-6 py-2 mr-2"
              >
                <Text style={{ fontFamily: 'Poppins-SemiBold' }} className="text-gray-700 text-base">
                  Reiniciar
                </Text>
              </TouchableOpacity>
              <View className="flex-row">
                <TouchableOpacity
                  onPress={() => setFilterModalVisible(false)}
                  className="bg-gray-200 rounded-full px-6 py-2 mr-2"
                >
                  <Text style={{ fontFamily: 'Poppins-SemiBold' }} className="text-gray-700 text-base">
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleApplyFilters}
                  className="bg-primary rounded-full px-6 py-2"
                >
                  <Text style={{ fontFamily: 'Poppins-SemiBold' }} className="text-white text-base">
                    Aplicar
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default Home;