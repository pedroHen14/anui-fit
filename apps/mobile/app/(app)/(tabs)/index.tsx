import React from 'react';
import { View, Text, ScrollView } from 'react-native';

export default function HomeScreen() {
  return (
    <ScrollView className="flex-1 bg-white">
      <View className="p-4">
        <Text className="text-3xl font-bold">Olá!</Text>
        <Text className="text-gray-600 mt-2">Visualização do plano de treino e dieta (RF06, RF07, RF08)</Text>
      </View>
    </ScrollView>
  );
}
