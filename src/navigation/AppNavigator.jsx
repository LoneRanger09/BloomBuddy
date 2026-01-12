import React, { useState } from 'react'

import WelcomeScreen from '../screens/WelcomeScreen'
import HomeScreen from '../screens/HomeScreen'
import PeriodScreen from '../screens/PeriodScreen'
import MoodScreen from '../screens/MoodScreen'
import ComfortScreen from '../screens/ComfortScreen'
import PrivacyScreen from '../screens/PrivacyScreen'

const SCREENS = {
  Welcome: WelcomeScreen,
  Home: HomeScreen,
  Period: PeriodScreen,
  Mood: MoodScreen,
  Comfort: ComfortScreen,
  Privacy: PrivacyScreen,
}

export default function AppNavigator(){
  const [route, setRoute] = useState('Welcome')
  const navigation = { navigate: (r) => setRoute(r) }
  const Screen = SCREENS[route] || WelcomeScreen

  return (
    <div>
      <Screen navigation={navigation} />
    </div>
  )
}