import React from 'react';
import { View, Text, ScrollView } from 'react-native';

export default function WorkoutScreen() {
  return (
    <ScrollView className="flex-1 bg-white">
      <View className="p-4">
        <Text className="text-3xl font-bold">Meu Treino</Text>
        <Text className="text-gray-600 mt-2">Visualização e registro de séries (RF08, RF10)</Text>
      </View>
    </ScrollView>
  );
}
