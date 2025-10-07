import { NextResponse } from 'next/server';

// Mock room data for different hotels
const mockRooms = {
  '1': [ // Grand Plaza Hotel
    {
      id: '1-1',
      hotelId: '1',
      name: 'Standard Room',
      type: 'standard',
      description: 'Comfortable room with city view',
      maxOccupancy: 2,
      bedType: 'Queen',
      size: '25 sqm',
      price: 150,
      amenities: ['WiFi', 'TV', 'AC', 'Mini Bar'],
      images: ['/api/placeholder/400/300'],
      available: true,
    },
    {
      id: '1-2',
      hotelId: '1',
      name: 'Deluxe Room',
      type: 'deluxe',
      description: 'Spacious room with premium amenities',
      maxOccupancy: 3,
      bedType: 'King',
      size: '35 sqm',
      price: 220,
      amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'Balcony', 'City View'],
      images: ['/api/placeholder/400/300'],
      available: true,
    },
    {
      id: '1-3',
      hotelId: '1',
      name: 'Suite',
      type: 'suite',
      description: 'Luxury suite with separate living area',
      maxOccupancy: 4,
      bedType: 'King',
      size: '60 sqm',
      price: 350,
      amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'Balcony', 'City View', 'Living Room', 'Kitchenette'],
      images: ['/api/placeholder/400/300'],
      available: true,
    },
  ],
  '2': [ // Ocean View Resort
    {
      id: '2-1',
      hotelId: '2',
      name: 'Ocean View Room',
      type: 'ocean',
      description: 'Room with direct ocean view',
      maxOccupancy: 2,
      bedType: 'Queen',
      size: '30 sqm',
      price: 280,
      amenities: ['WiFi', 'TV', 'AC', 'Ocean View', 'Balcony'],
      images: ['/api/placeholder/400/300'],
      available: true,
    },
    {
      id: '2-2',
      hotelId: '2',
      name: 'Beachfront Suite',
      type: 'beachfront',
      description: 'Luxury suite with private beach access',
      maxOccupancy: 4,
      bedType: 'King',
      size: '70 sqm',
      price: 450,
      amenities: ['WiFi', 'TV', 'AC', 'Ocean View', 'Private Beach Access', 'Living Room', 'Kitchenette'],
      images: ['/api/placeholder/400/300'],
      available: true,
    },
  ],
  '3': [ // City Center Inn
    {
      id: '3-1',
      hotelId: '3',
      name: 'Business Room',
      type: 'business',
      description: 'Room designed for business travelers',
      maxOccupancy: 2,
      bedType: 'Queen',
      size: '22 sqm',
      price: 120,
      amenities: ['WiFi', 'TV', 'AC', 'Desk', 'Business Center Access'],
      images: ['/api/placeholder/400/300'],
      available: true,
    },
    {
      id: '3-2',
      hotelId: '3',
      name: 'Executive Room',
      type: 'executive',
      description: 'Upgraded room with business amenities',
      maxOccupancy: 2,
      bedType: 'King',
      size: '28 sqm',
      price: 180,
      amenities: ['WiFi', 'TV', 'AC', 'Desk', 'Business Center Access', 'City View'],
      images: ['/api/placeholder/400/300'],
      available: true,
    },
  ],
  '4': [ // Mountain Lodge
    {
      id: '4-1',
      hotelId: '4',
      name: 'Mountain View Room',
      type: 'mountain',
      description: 'Room with stunning mountain views',
      maxOccupancy: 2,
      bedType: 'Queen',
      size: '28 sqm',
      price: 200,
      amenities: ['WiFi', 'TV', 'AC', 'Mountain View', 'Fireplace'],
      images: ['/api/placeholder/400/300'],
      available: true,
    },
    {
      id: '4-2',
      hotelId: '4',
      name: 'Luxury Cabin',
      type: 'cabin',
      description: 'Private cabin with mountain views',
      maxOccupancy: 4,
      bedType: 'King',
      size: '50 sqm',
      price: 320,
      amenities: ['WiFi', 'TV', 'AC', 'Mountain View', 'Fireplace', 'Private Deck', 'Kitchenette'],
      images: ['/api/placeholder/400/300'],
      available: true,
    },
  ],
  '5': [ // Garden Hotel
    {
      id: '5-1',
      hotelId: '5',
      name: 'Garden Room',
      type: 'garden',
      description: 'Peaceful room overlooking the gardens',
      maxOccupancy: 2,
      bedType: 'Queen',
      size: '25 sqm',
      price: 130,
      amenities: ['WiFi', 'TV', 'AC', 'Garden View', 'Balcony'],
      images: ['/api/placeholder/400/300'],
      available: true,
    },
    {
      id: '5-2',
      hotelId: '5',
      name: 'Family Room',
      type: 'family',
      description: 'Spacious room perfect for families',
      maxOccupancy: 4,
      bedType: 'Two Queens',
      size: '35 sqm',
      price: 190,
      amenities: ['WiFi', 'TV', 'AC', 'Garden View', 'Family Friendly'],
      images: ['/api/placeholder/400/300'],
      available: true,
    },
  ],
};

export async function GET(request, { params }) {
  try {
    const { hotelId } = params;
    const { searchParams } = new URL(request.url);
    const checkIn = searchParams.get('checkIn');
    const checkOut = searchParams.get('checkOut');
    const guests = searchParams.get('guests');

    const rooms = mockRooms[hotelId] || [];

    // Filter rooms based on availability and guest count
    let filteredRooms = rooms.filter(room => room.available);

    if (guests) {
      const guestCount = parseInt(guests);
      filteredRooms = filteredRooms.filter(room => room.maxOccupancy >= guestCount);
    }

    // In a real app, you would check availability based on checkIn/checkOut dates
    // For now, we'll just return all available rooms

    return NextResponse.json({
      success: true,
      data: filteredRooms,
      total: filteredRooms.length,
      hotelId
    });
  } catch (error) {
    console.error('Error fetching rooms:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch rooms' },
      { status: 500 }
    );
  }
}
