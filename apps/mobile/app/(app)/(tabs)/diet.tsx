import React from 'react';
import { View, Text, ScrollView } from 'react-native';

export default function DietScreen() {
  return (
    <ScrollView className="flex-1 bg-white">
      <View className="p-4">
        <Text className="text-3xl font-bold">Minha Dieta</Text>
        <Text className="text-gray-600 mt-2">Visualização e registro de refeições (RF07, RF09)</Text>
      </View>
    </ScrollView>
  );
}
