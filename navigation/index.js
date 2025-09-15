import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import WelcomeScreen from '../src/screens/WelcomeScreen';
import NationalityScreen from '../src/screens/NationalityScreen';
import AadharFormScreen from '../src/screens/AadharFormScreen';
import PassportFormScreen from '../src/screens/PassportFormScreen';
import IDResultScreen from '../src/screens/IDResultScreen';
import DashboardScreen from '../src/screens/DashBoardScreen';

const Stack = createNativeStackNavigator();

export default function RootStack() {
  return (
    <Stack.Navigator initialRouteName="Welcome" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Nationality" component={NationalityScreen} />
      <Stack.Screen name="AadharForm" component={AadharFormScreen} />
      <Stack.Screen name="PassportForm" component={PassportFormScreen} />
      <Stack.Screen name="IDResult" component={IDResultScreen} />
      <Stack.Screen name="Dashboard" component={DashboardScreen} />
    </Stack.Navigator>
  );
}

