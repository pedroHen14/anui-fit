import React, { useRef, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Dimensions, ListRenderItem } from 'react-native';
import { useRouter } from 'expo-router';
import { useOnboardingStore } from '../../src/stores/onboarding-store';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Slide {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
}

const SLIDES: Slide[] = [
  {
    id: '1',
    emoji: '🏋️',
    title: 'Treine mais inteligente',
    subtitle: 'Nossa IA cria um plano de treino personalizado para seus objetivos e disponibilidade.',
  },
  {
    id: '2',
    emoji: '🥗',
    title: 'Alimentação sob medida',
    subtitle: 'Receba um plano alimentar adaptado ao seu metabolismo, metas e restrições.',
  },
  {
    id: '3',
    emoji: '📈',
    title: 'Acompanhe sua evolução',
    subtitle: 'Registre treinos, refeições e peso para visualizar seu progresso ao longo do tempo.',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const setCompletedOnboarding = useOnboardingStore((s) => s.setCompletedOnboarding);
  const flatListRef = useRef<FlatList<Slide>>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const isLastSlide = currentIndex === SLIDES.length - 1;

  function handleFinish() {
    setCompletedOnboarding(true);
    router.replace('/(auth)');
  }

  function handleNext() {
    if (isLastSlide) {
      handleFinish();
    } else {
      const nextIndex = currentIndex + 1;
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      setCurrentIndex(nextIndex);
    }
  }

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: Array<{ index: number | null }> }) => {
    if (viewableItems.length > 0 && viewableItems[0].index !== null) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const renderItem: ListRenderItem<Slide> = ({ item }) => (
    <View style={{ width: SCREEN_WIDTH }} className="flex-1 items-center justify-center px-8">
      <Text style={{ fontSize: 96 }}>{item.emoji}</Text>
      <Text className="text-2xl font-bold text-gray-900 text-center mt-8 mb-4">{item.title}</Text>
      <Text className="text-base text-gray-500 text-center leading-6">{item.subtitle}</Text>
    </View>
  );

  return (
    <View className="flex-1 bg-white">
      <TouchableOpacity
        className="absolute top-14 right-6 z-10 py-2 px-4"
        onPress={handleFinish}
        accessibilityLabel="Pular onboarding"
      >
        <Text className="text-gray-400 text-base font-medium">Pular</Text>
      </TouchableOpacity>

      <FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        getItemLayout={(_, index) => ({
          length: SCREEN_WIDTH,
          offset: SCREEN_WIDTH * index,
          index,
        })}
      />

      <View className="pb-12 px-8">
        <View className="flex-row justify-center items-center mb-8">
          {SLIDES.map((_, i) => (
            <View
              key={i}
              className={`h-2 rounded-full mx-1 ${i === currentIndex ? 'w-6 bg-gray-900' : 'w-2 bg-gray-300'}`}
            />
          ))}
        </View>

        <TouchableOpacity
          className="bg-gray-900 rounded-2xl py-4 items-center"
          onPress={handleNext}
          accessibilityLabel={isLastSlide ? 'Começar' : 'Próximo slide'}
        >
          <Text className="text-white text-base font-semibold">
            {isLastSlide ? 'Começar' : 'Próximo'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
