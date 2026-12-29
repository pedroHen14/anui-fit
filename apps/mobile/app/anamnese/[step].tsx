import React from 'react';
import { View, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

export default function AnamneseStep() {
  const { step } = useLocalSearchParams<{ step: string }>();

  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-2xl font-bold">Anamnese</Text>
      <Text className="text-gray-600 mt-2">Step {step}</Text>
      <Text className="text-gray-500 mt-4">Formulário multi-step pós-cadastro (RF04)</Text>
    </View>
  );
}
