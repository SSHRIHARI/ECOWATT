import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import React from 'react';
import Appliance from './components/Appliance';
import ChatBot from './components/ChatBot';
import ConnectAppliance from './components/ConnectAppliance';
import EducateUser from './components/EducateUser';
import Home from './components/Home';
import Login from './components/Login';
import MostConsumption from './components/MostConsumption';
import PowerUsage from './components/PowerUsage';
import Rewards from './components/Rewards';
import Signup from './components/Signup';
import { UserProvider } from './context/UserContext';

export type RootStackParamList = {
  Home: undefined;
  Login: undefined;
  Signup: undefined;
  PowerUsage: undefined;
  Rewards: undefined;
  Appliance: undefined;
  ConnectAppliance: undefined;
  MostConsumption: undefined;
  EducateUser: undefined;
  ChatBot: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

function App() {
  return (
    <UserProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="Home" component={Home} />
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Signup" component={Signup} />
          <Stack.Screen name="PowerUsage" component={PowerUsage} />
          <Stack.Screen name="Rewards" component={Rewards} />
          <Stack.Screen name="Appliance" component={Appliance} />
          <Stack.Screen name="ConnectAppliance" component={ConnectAppliance} />
          <Stack.Screen name="MostConsumption" component={MostConsumption} />
          <Stack.Screen name="EducateUser" component={EducateUser} />
          <Stack.Screen name="ChatBot" component={ChatBot} />
        </Stack.Navigator>
      </NavigationContainer>
    </UserProvider>
  );
}

export default App;
