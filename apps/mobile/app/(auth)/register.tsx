import React from 'react';
import { View, Text } from 'react-native';

export default function RegisterScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-2xl font-bold">Register</Text>
      <Text className="text-gray-600 mt-2">Cadastro de novo usuário</Text>
    </View>
  );
}
