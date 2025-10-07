"use client";

import React, { useState, useCallback, useMemo, useEffect } from 'react';

// Logic
import determineScreens from './determineScreens';
import handleSubmit from './handleSubmit';

// Local Storage
import { setLocalStorage, getLocalStorage } from './localStorage';

// UI Components
import { Card, CardContent, CardHeader, CardTitle } from '@/core/ui/card';
import { Progress } from '@/core/ui/progress';

// Import all checkout screens
// Because these screens are only used in the checkout module, we can define them as a sibling to the module itself rather than in the core.
import HotelRoomDateScreen from './screens/HotelRoomDateScreen';
import CustomerInfoScreen from './screens/CustomerInfoScreen';
import PetInfoScreen from './screens/PetInfoScreen';
import PaymentScreen from './screens/PaymentScreen';
import DealsScreen from './screens/DealsScreen';
import SummaryScreen from './screens/SummaryScreen';

// Define the checkout screen components mapping
const SCREEN_COMPONENTS = {
  'hotel-room-date': HotelRoomDateScreen,
  'customer-info': CustomerInfoScreen,
  'pet-info': PetInfoScreen,
  'payment': PaymentScreen,
  'deals': DealsScreen,
  'summary': SummaryScreen,
};

// Define screen titles mapping
// This could be on the same object as above, but let's add some 'relational' data here for an extended example.
const SCREEN_TITLES = {
  'hotel-room-date': 'Hotel & Dates',
  'customer-info': 'Customer Info',
  'pet-info': 'Pet Information',
  'payment': 'Payment',
  'deals': 'Deals & Services',
  'summary': 'Summary',
};

// Initial screens array - this will be dynamically modified
const INITIAL_SCREENS = ['hotel-room-date'];

// LocalStorage keys
const CHECKOUT_STEP_KEY = 'checkout-current-step';
const CHECKOUT_STATE_KEY = 'checkout-state';

// Helper function to clear checkout localStorage
const clearCheckoutStorage = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(CHECKOUT_STEP_KEY);
    localStorage.removeItem(CHECKOUT_STATE_KEY);
  }
};

// The checkout module
export default function CheckoutModule() {
  const [currentStep, setCurrentStep] = useState(() => {
    // Initialize from localStorage or default to 0
    if (typeof window !== 'undefined') {
      const savedStep = getLocalStorage(CHECKOUT_STEP_KEY);
      return savedStep !== null ? savedStep : 0;
    }
    return 0;
  });
  
  const [isLoading, setIsLoading] = useState(false);
  
  //
  // We have the total state here, but we do not do any valdation, that is done on the screen level.
  // This module only cares about housing the data and using it to determine the next screen via our presentational logic.
  const [state, setState] = useState(() => {
    // Initialize from localStorage or default empty state
    if (typeof window !== 'undefined') {
      const savedState = getLocalStorage(CHECKOUT_STATE_KEY);
      return savedState || {
        'hotel-room-date': {},
        'customer-info': {},
        'pet-info': {},
        'payment': {},
        'deals': {},
      };
    }
    return {
      'hotel-room-date': {},
      'customer-info': {},
      'pet-info': {},
      'payment': {},
      'deals': {},
    };
  });

  //
  // The screens is determined based on the data + our presentational logic.
  const screens = useMemo(() => {
    return determineScreens(currentStep, INITIAL_SCREENS, state);
  }, [currentStep, state]);
  
  // Persist currentStep to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setLocalStorage(CHECKOUT_STEP_KEY, currentStep);
    }
  }, [currentStep]);
  
  // Persist state to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setLocalStorage(CHECKOUT_STATE_KEY, state);
    }
  }, [state]);
  
  //
  // The handle next and previous screens is handled by a presentialtional function, which determines the next steps.
  const handleNext = useCallback((screenData) => {
    setIsLoading(true);
    
    // Store current screen data
    const currentScreenId = screens[currentStep];
    setState(prev => ({
      ...prev,
      [currentScreenId]: screenData
    }));
    
    // Move to next step - screens array will be recomputed automatically via useMemo
    // Only increment if we're not at the last step
    if (currentStep < screens.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
    
    setIsLoading(false);
  }, [currentStep, screens]);

  const handlePrevious = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  }, [currentStep]);

  // 
  // We have a submit function that can be used to submit the data to the API,
  // We house it in it's own file to isolate the submit logic away from the module itself.
  const handleSubmitCallback = useCallback(async (screenData) => {
    setIsLoading(true);
    
    // Store final screen data
    const currentScreenId = screens[currentStep];
    const finalState = {
      ...state,
      [currentScreenId]: screenData
    };
    
    const submit = await handleSubmit(finalState);

    if (submit.success) {
      // Clear localStorage on successful submission
      clearCheckoutStorage();
      
      alert('Booking confirmed! Check your email for confirmation details.');
    } else {
      alert('There was an error processing your booking. Please try again.');
    }
    
    setIsLoading(false);
  }, [currentStep, state, screens]);

  // Render time logic to getting the correct step and progress indicator
  const currentScreenId = screens[currentStep];
  const CurrentScreen = SCREEN_COMPONENTS[currentScreenId];
  const progress = screens.length > 0 ? ((currentStep + 1) / screens.length) * 100 : 0;

  // Safety check - don't render if no current screen
  if (!CurrentScreen) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <Card>
            <CardContent className="p-8 text-center">
              <p>Loading checkout...</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">
              Hotel Booking Checkout
            </CardTitle>
            <div className="mt-4">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Step {currentStep + 1} of {screens.length}</span>
                <span>{Math.round(progress)}% Complete</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </CardHeader>
        </Card>

        <CurrentScreen
          state={state}
          onNext={handleNext}
          onSubmit={handleSubmitCallback}
          onPrevious={handlePrevious}
          isLoading={isLoading}
          isLastStep={currentStep === screens.length - 1}
        />
      </div>
    </div>
  );
}
