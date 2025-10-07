import { NextResponse } from 'next/server';

// Mock offers data for different hotels
const mockOffers = {
  '1': [ // Grand Plaza Hotel
    {
      id: '1-1',
      hotelId: '1',
      name: 'Early Bird Special',
      description: 'Book 30 days in advance and save 20%',
      discount: 20,
      type: 'percentage',
      minStay: 2,
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      category: 'deal',
    },
    {
      id: '1-2',
      hotelId: '1',
      name: 'Weekend Package',
      description: 'Stay Friday-Sunday and get free breakfast',
      discount: 0,
      type: 'package',
      minStay: 2,
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      category: 'deal',
      includes: ['Free Breakfast'],
    },
    {
      id: '1-3',
      hotelId: '1',
      name: 'Spa Treatment',
      description: 'Relaxing 60-minute massage',
      price: 120,
      type: 'service',
      duration: '60 minutes',
      category: 'service',
    },
    {
      id: '1-4',
      hotelId: '1',
      name: 'Airport Transfer',
      description: 'Private car transfer to/from airport',
      price: 50,
      type: 'service',
      duration: 'One way',
      category: 'service',
    },
  ],
  '2': [ // Ocean View Resort
    {
      id: '2-1',
      hotelId: '2',
      name: 'Beach Package',
      description: 'Stay 3+ nights and get free beach activities',
      discount: 0,
      type: 'package',
      minStay: 3,
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      category: 'deal',
      includes: ['Beach Chairs', 'Umbrella', 'Snorkeling Gear'],
    },
    {
      id: '2-2',
      hotelId: '2',
      name: 'Romance Package',
      description: 'Perfect for couples with champagne and dinner',
      price: 200,
      type: 'package',
      duration: 'One night',
      category: 'deal',
      includes: ['Champagne', 'Romantic Dinner', 'Flowers'],
    },
    {
      id: '2-3',
      hotelId: '2',
      name: 'Water Sports',
      description: 'Jet ski rental for 2 hours',
      price: 80,
      type: 'service',
      duration: '2 hours',
      category: 'service',
    },
  ],
  '3': [ // City Center Inn
    {
      id: '3-1',
      hotelId: '3',
      name: 'Business Package',
      description: 'Extended stay discount for business travelers',
      discount: 15,
      type: 'percentage',
      minStay: 5,
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      category: 'deal',
    },
    {
      id: '3-2',
      hotelId: '3',
      name: 'Meeting Room',
      description: 'Private meeting room for up to 10 people',
      price: 150,
      type: 'service',
      duration: 'Half day',
      category: 'service',
    },
  ],
  '4': [ // Mountain Lodge
    {
      id: '4-1',
      hotelId: '4',
      name: 'Adventure Package',
      description: 'Stay 2+ nights and get guided hiking tour',
      discount: 0,
      type: 'package',
      minStay: 2,
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      category: 'deal',
      includes: ['Guided Hiking Tour', 'Equipment Rental'],
    },
    {
      id: '4-2',
      hotelId: '4',
      name: 'Ski Equipment',
      description: 'Full ski equipment rental',
      price: 60,
      type: 'service',
      duration: 'Full day',
      category: 'service',
    },
  ],
  '5': [ // Garden Hotel
    {
      id: '5-1',
      hotelId: '5',
      name: 'Family Package',
      description: 'Stay with kids and get free activities',
      discount: 0,
      type: 'package',
      minStay: 2,
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      category: 'deal',
      includes: ['Kids Activities', 'Family Dinner'],
    },
    {
      id: '5-2',
      hotelId: '5',
      name: 'Garden Tour',
      description: 'Guided tour of the hotel gardens',
      price: 25,
      type: 'service',
      duration: '1 hour',
      category: 'service',
    },
  ],
};

export async function GET(request, { params }) {
  try {
    const { hotelId } = params;
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category'); // 'deal' or 'service'
    const checkIn = searchParams.get('checkIn');
    const checkOut = searchParams.get('checkOut');

    let offers = mockOffers[hotelId] || [];

    // Filter by category if specified
    if (category) {
      offers = offers.filter(offer => offer.category === category);
    }

    // In a real app, you would check if offers are valid for the given dates
    // For now, we'll just return all offers

    return NextResponse.json({
      success: true,
      data: offers,
      total: offers.length,
      hotelId
    });
  } catch (error) {
    console.error('Error fetching offers:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch offers' },
      { status: 500 }
    );
  }
}
