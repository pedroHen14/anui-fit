import React from 'react';
import { View, Text } from 'react-native';

export default function PlansScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-2xl font-bold">Planos e Pagamentos</Text>
      <Text className="text-gray-600 mt-2">Assinaturas via IAP (RF13)</Text>
    </View>
  );
}
