import React, { useRef, useState } from 'react';
import {
    Animated,
    FlatList,
    Keyboard,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useSearchHistory } from '../hooks/useSearchHistory';

interface SearchBarProps {
  onSearch: (text: string) => void;
  onClear: () => void;
  placeholder?: string;
  suggestions?: string[];
}

const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  onClear,
  placeholder = 'Buscar ofertas...',
  suggestions = [],
}) => {
  const [searchText, setSearchText] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const animatedWidth = useRef(new Animated.Value(0)).current;
  const animatedHeight = useRef(new Animated.Value(0)).current;

  // Usar el hook para gestionar el historial
  const { searchHistory, addSearch, clearHistory, loading } = useSearchHistory();

  const handleExpand = () => {
    setIsExpanded(true);
    setShowSuggestions(true);
    
    Animated.parallel([
      Animated.spring(animatedWidth, {
        toValue: 1,
        useNativeDriver: false,
        tension: 50,
        friction: 7,
      }),
      Animated.spring(animatedHeight, {
        toValue: 1,
        useNativeDriver: false,
        tension: 50,
        friction: 7,
      }),
    ]).start();
  };

  const handleCollapse = () => {
    setIsExpanded(false);
    setShowSuggestions(false);
    Keyboard.dismiss();
    
    Animated.parallel([
      Animated.spring(animatedWidth, {
        toValue: 0,
        useNativeDriver: false,
        tension: 50,
        friction: 7,
      }),
      Animated.spring(animatedHeight, {
        toValue: 0,
        useNativeDriver: false,
        tension: 50,
        friction: 7,
      }),
    ]).start();
  };

  const handleSearch = async (text: string) => {
    if (text.trim()) {
      await addSearch(text); // Guardar en el historial usando el hook
      onSearch(text);
      setShowSuggestions(false);
      Keyboard.dismiss();
    }
  };

  const handleClear = () => {
    setSearchText('');
    onClear();
    handleCollapse();
  };

  const handleSuggestionPress = (suggestion: string) => {
    setSearchText(suggestion);
    handleSearch(suggestion);
  };

  const handleClearHistory = async () => {
    await clearHistory(); // Limpiar historial usando el hook
  };

  // Filtrar sugerencias basadas en el texto de búsqueda
  const filteredSuggestions = searchText.length > 0
    ? suggestions.filter(suggestion =>
        suggestion.toLowerCase().includes(searchText.toLowerCase())
      )
    : [];

  // Combinar sugerencias filtradas con historial
  const displayItems = searchText.length > 0 
    ? filteredSuggestions 
    : searchHistory;

  const animatedContainerStyle = {
    height: animatedHeight.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 300],
    }),
    opacity: animatedHeight,
  };

  return (
    <View style={styles.container}>
      {/* Search Input */}
      <View style={styles.searchBarContainer}>
        <View style={styles.searchInputWrapper}>
          <Icon name="search" size={20} color="#9CA3AF" style={styles.searchIcon} />
          
          <TextInput
            style={styles.searchInput}
            placeholder={placeholder}
            placeholderTextColor="#9CA3AF"
            value={searchText}
            onChangeText={setSearchText}
            onFocus={handleExpand}
            onSubmitEditing={() => handleSearch(searchText)}
            returnKeyType="search"
          />

          {searchText.length > 0 && (
            <Pressable onPress={handleClear} style={styles.clearButton}>
              <Icon name="close" size={20} color="#6B7280" />
            </Pressable>
          )}
        </View>

        {isExpanded && (
          <Pressable onPress={handleCollapse} style={styles.cancelButton}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </Pressable>
        )}
      </View>

      {/* Suggestions Dropdown */}
      {showSuggestions && (
        <Animated.View style={[styles.suggestionsContainer, animatedContainerStyle]}>
          <FlatList
            data={displayItems}
            keyExtractor={(item, index) => `${item}-${index}`}
            ListHeaderComponent={() => (
              <View style={styles.suggestionHeader}>
                <Text style={styles.suggestionHeaderText}>
                  {searchText.length > 0 ? 'Sugerencias' : 'Búsquedas recientes'}
                </Text>
                {searchText.length === 0 && searchHistory.length > 0 && (
                  <Pressable onPress={handleClearHistory}>
                    <Text style={styles.clearHistoryText}>Limpiar</Text>
                  </Pressable>
                )}
              </View>
            )}
            renderItem={({ item }) => (
              <Pressable
                style={styles.suggestionItem}
                onPress={() => handleSuggestionPress(item)}
              >
                <Icon
                  name={searchText.length > 0 ? 'search' : 'history'}
                  size={18}
                  color="#6B7280"
                  style={styles.suggestionIcon}
                />
                <Text style={styles.suggestionText}>{item}</Text>
                <Icon name="north-west" size={16} color="#9CA3AF" />
              </Pressable>
            )}
            ListEmptyComponent={() => (
              <View style={styles.emptyContainer}>
                <Icon name="search-off" size={32} color="#D1D5DB" />
                <Text style={styles.emptyText}>
                  {loading ? 'Cargando...' : 'No hay sugerencias'}
                </Text>
              </View>
            )}
            showsVerticalScrollIndicator={false}
          />
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    zIndex: 100,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'white',
  },
  searchInputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1F2937',
    fontFamily: 'Poppins-Regular',
  },
  clearButton: {
    padding: 4,
  },
  cancelButton: {
    marginLeft: 12,
    paddingVertical: 8,
  },
  cancelText: {
    color: '#3B82F6',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Poppins-SemiBold',
  },
  suggestionsContainer: {
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    overflow: 'hidden',
  },
  suggestionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  suggestionHeaderText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontFamily: 'Poppins-SemiBold',
  },
  clearHistoryText: {
    fontSize: 13,
    color: '#EF4444',
    fontWeight: '600',
    fontFamily: 'Poppins-SemiBold',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F9FAFB',
  },
  suggestionIcon: {
    marginRight: 12,
  },
  suggestionText: {
    flex: 1,
    fontSize: 15,
    color: '#374151',
    fontFamily: 'Poppins-Regular',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
    fontFamily: 'Poppins-Regular',
  },
});

export default SearchBar;