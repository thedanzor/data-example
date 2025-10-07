# Checkout Module - Separation of Concerns

This checkout module demonstrates a few key separations of concerns to keep things simple and maintainable.

## The Separations We're Making

### 1. **Business Data Lives in the API Layer**

Hotels, rooms, and offers are cached at the Next.js API layer. This means:
- We don't need to store business data in React state
- If this was a pure React project, SWR would be a good alternative
- The frontend just fetches what it needs when it needs it

```javascript
// API routes handle caching
/api/hotels/[hotelId]/rooms
/api/hotels/[hotelId]/offers
```

### 2. **Module Houses State, Screens Handle Validation**

The checkout module is responsible for:
- Storing form data across screens
- Managing navigation between screens
- Persisting progress to localStorage

Each screen is responsible for:
- Validating its own form data
- Showing validation errors
- Only calling `onNext()` with clean, validated data

```javascript
// Module just stores data - no validation
const [state, setState] = useState({
  'hotel-room-date': {},
  'customer-info': {},
  // ...
});

// Screens validate before calling onNext
const handleSubmit = (formData) => {
  if (validateForm(formData)) {
    onNext(formData); // Only clean data gets passed up
  }
};
```

### 3. **One Utililty Handles the Presentational Logic**

**`determineScreens.js`** - Decides screen order:
- Which screens to show based on user choices
- When to add/remove screens (like pet info)
- The flow logic

### 3.1 **One Utililty Handles the Submit Logic**

**`handleSubmit.js`** - Handles the booking submission:
- API calls to create the booking
- Error handling
- Success/failure responses

### 4. **State Only Where It's Needed**

- **Module state**: Form data that needs to persist across screens
- **Screen state**: Temporary UI state (loading, errors, form values)
- **API cache**: Business data that doesn't change during checkout

### 5. **localStorage for Returning Users**

Added localStorage persistence as a foundation:
- Saves progress so users can close browser and return
- Clears data on successful booking
- Not fully implemented yet, but shows the pattern i hope

```javascript
// Auto-save progress
useEffect(() => {
  setLocalStorage('checkout-state', state);
}, [state]);

// Clear on success
if (submit.success) {
  clearCheckoutStorage();
}
```

## File Structure

```
src/core/modules/checkout/
├── index.jsx                 # Main module - state & navigation
├── determineScreens.js       # Screen flow logic
├── handleSubmit.js          # Booking submission
├── localStorage.js          # Persistence utilities
└── screens/
    ├── HotelRoomDateScreen.jsx    # Validates hotel/date selection
    ├── CustomerInfoScreen.jsx     # Validates customer details
    ├── PetInfoScreen.jsx          # Validates pet information
    ├── PaymentScreen.jsx          # Validates payment details
    ├── DealsScreen.jsx            # Validates deal selection
    └── SummaryScreen.jsx          # Shows final summary
```

## How It Works

1. **User fills out a screen** → Screen validates data
2. **Screen calls `onNext(cleanData)`** → Module stores data
3. **Module determines next screens** → Based on stored data
4. **User navigates** → Module just increments step counter
5. **Screens array updates** → Reactively based on state


## Getting Started

```bash
yarn && yarn dev
```

Open [http://localhost:3000](http://localhost:3000) to see the checkout module in action.
