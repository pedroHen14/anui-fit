import React from 'react';
import { View, Text, ScrollView } from 'react-native';

export default function ProfileScreen() {
  return (
    <ScrollView className="flex-1 bg-white">
      <View className="p-4">
        <Text className="text-3xl font-bold">Meu Perfil</Text>
        <Text className="text-gray-600 mt-2">Perfil e progressão (RF12)</Text>
      </View>
    </ScrollView>
  );
}
