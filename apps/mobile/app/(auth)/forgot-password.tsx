import React from 'react';
import { View, Text } from 'react-native';

export default function ForgotPasswordScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-2xl font-bold">Recuperar Senha</Text>
      <Text className="text-gray-600 mt-2">Reset de senha via email</Text>
    </View>
  );
}
