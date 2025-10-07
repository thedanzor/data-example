//
// This is our presentational logic to determine the screens to render based on the data.
// We do not validate the business logic here, but see if the data we have is useful for determining the next screen.
const determineScreens = (currentStep, initialState, state) => {
  // Start with the initial screens array
  let screens = [...initialState];
  
  // Always include customer-info after hotel-room-date
  if (state['hotel-room-date'] && !screens.includes('customer-info')) {
    screens.push('customer-info');
  }
  
  // Add pet-info if user has indicated they have a pet
  if (state['customer-info'] && state['customer-info'].hasPet) {
    if (!screens.includes('pet-info')) {
      // Insert pet-info after customer-info
      const customerIndex = screens.indexOf('customer-info');
      screens.splice(customerIndex + 1, 0, 'pet-info');
    }
  }
  
  // Always include payment screen
  if (state['customer-info'] && !screens.includes('payment')) {
    screens.push('payment');
  }
  
  // Add deals screen if user wants to see deals
  // This could actually be a great time to do some fetch requests based on the hotel + room to get live deal information to present to the user.
  // For now we'll just use some static metrics.
  if (state['payment'] && state['payment'].showDeals) {
    if (!screens.includes('deals')) {
      // Insert deals after payment
      const paymentIndex = screens.indexOf('payment');
      screens.splice(paymentIndex + 1, 0, 'deals');
    }
  }
  
  // Always include summary as the final screen
  if (state['payment'] && !screens.includes('summary')) {
    screens.push('summary');
  }
  
  return screens;
}

export default determineScreens;