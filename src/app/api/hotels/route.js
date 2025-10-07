import { NextResponse } from 'next/server';

// Mock hotel data
const mockHotels = [
  {
    id: '1',
    name: 'Grand Plaza Hotel',
    location: 'Downtown',
    rating: 4.5,
    priceRange: '$$$',
    amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Gym'],
    description: 'Luxury hotel in the heart of downtown with stunning city views.',
    image: '/api/placeholder/400/300',
    petFriendly: true,
    checkInTime: '15:00',
    checkOutTime: '11:00',
  },
  {
    id: '2',
    name: 'Ocean View Resort',
    location: 'Beachfront',
    rating: 4.8,
    priceRange: '$$$$',
    amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Gym', 'Beach Access'],
    description: 'Premium beachfront resort with private beach access.',
    image: '/api/placeholder/400/300',
    petFriendly: false,
    checkInTime: '16:00',
    checkOutTime: '12:00',
  },
  {
    id: '3',
    name: 'City Center Inn',
    location: 'Business District',
    rating: 4.2,
    priceRange: '$$',
    amenities: ['WiFi', 'Restaurant', 'Business Center'],
    description: 'Comfortable hotel perfect for business travelers.',
    image: '/api/placeholder/400/300',
    petFriendly: true,
    checkInTime: '14:00',
    checkOutTime: '11:00',
  },
  {
    id: '4',
    name: 'Mountain Lodge',
    location: 'Mountain View',
    rating: 4.6,
    priceRange: '$$$',
    amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Hiking Trails'],
    description: 'Rustic luxury lodge with breathtaking mountain views.',
    image: '/api/placeholder/400/300',
    petFriendly: true,
    checkInTime: '15:00',
    checkOutTime: '11:00',
  },
  {
    id: '5',
    name: 'Garden Hotel',
    location: 'Suburbs',
    rating: 4.0,
    priceRange: '$$',
    amenities: ['WiFi', 'Pool', 'Restaurant', 'Garden'],
    description: 'Peaceful hotel surrounded by beautiful gardens.',
    image: '/api/placeholder/400/300',
    petFriendly: true,
    checkInTime: '15:00',
    checkOutTime: '11:00',
  },
];

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const location = searchParams.get('location');
    const petFriendly = searchParams.get('petFriendly');
    const minRating = searchParams.get('minRating');

    let filteredHotels = [...mockHotels];

    // Filter by location
    if (location) {
      filteredHotels = filteredHotels.filter(hotel => 
        hotel.location.toLowerCase().includes(location.toLowerCase())
      );
    }

    // Filter by pet friendly
    if (petFriendly === 'true') {
      filteredHotels = filteredHotels.filter(hotel => hotel.petFriendly);
    }

    // Filter by minimum rating
    if (minRating) {
      const minRatingNum = parseFloat(minRating);
      filteredHotels = filteredHotels.filter(hotel => hotel.rating >= minRatingNum);
    }

    return NextResponse.json({
      success: true,
      data: filteredHotels,
      total: filteredHotels.length
    });
  } catch (error) {
    console.error('Error fetching hotels:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch hotels' },
      { status: 500 }
    );
  }
}
