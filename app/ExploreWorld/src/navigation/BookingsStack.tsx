import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import BookingsScreen from '../screens/bookings/BookingsScreen';
import HotelSearchScreen from '../screens/bookings/HotelSearchScreen';
import HotelListScreen from '../screens/bookings/HotelListScreen';
import HotelDetailScreen from '../screens/bookings/HotelDetailScreen';
import BookingConfirmationScreen from '../screens/bookings/BookingConfirmationScreen';
import TransportSearchScreen from '../screens/bookings/TransportSearchScreen';
import ETicketScreen from '../screens/bookings/ETicketScreen';

const Stack = createStackNavigator();

const BookingsStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Bookings"            component={BookingsScreen} />
    <Stack.Screen name="HotelSearch"         component={HotelSearchScreen} />
    <Stack.Screen name="HotelList"           component={HotelListScreen} />
    <Stack.Screen name="HotelDetail"         component={HotelDetailScreen} />
    <Stack.Screen name="BookingConfirmation" component={BookingConfirmationScreen} />
    <Stack.Screen name="TransportSearch"     component={TransportSearchScreen} />
    <Stack.Screen name="ETicket"             component={ETicketScreen} />
  </Stack.Navigator>
);

export default BookingsStack;
