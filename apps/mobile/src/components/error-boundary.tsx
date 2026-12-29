import React, { Component, ReactNode } from 'react';
import { View, Text, Pressable } from 'react-native';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error) {
    console.error('Error caught by boundary:', error);
  }

  resetError = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View className="flex-1 items-center justify-center bg-white p-4">
          <Text className="text-2xl font-bold text-red-600">Algo deu errado</Text>
          <Text className="text-gray-600 mt-2 text-center">{this.state.error?.message}</Text>
          <Pressable
            onPress={this.resetError}
            className="mt-6 bg-blue-500 rounded-lg px-6 py-3"
          >
            <Text className="text-white font-semibold">Tentar novamente</Text>
          </Pressable>
        </View>
      );
    }

    return this.props.children;
  }
}
