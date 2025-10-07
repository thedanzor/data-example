"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/core/ui/card';
import { Button } from '@/core/ui/button';
import { Badge } from '@/core/ui/badge';
import { Separator } from '@/core/ui/separator';
import { 
  CheckCircle, 
  MapPin, 
  Calendar, 
  User, 
  CreditCard, 
  PawPrint,
  Gift,
  ShoppingBag,
  Calculator,
  Receipt
} from 'lucide-react';
import { format } from 'date-fns';

export default function SummaryScreen({ state, onNext, onSubmit, onPrevious, isLoading, isLastStep }) {
  const [hotel, setHotel] = useState(null);
  const [room, setRoom] = useState(null);
  const [deals, setDeals] = useState([]);
  const [services, setServices] = useState([]);

  useEffect(() => {
    loadSummaryData();
  }, []);

  const loadSummaryData = async () => {
    const hotelId = state['hotel-room-date']?.hotelId;
    const roomId = state['hotel-room-date']?.roomId;
    const selectedDeals = state['deals']?.selectedDeals || [];
    const selectedServices = state['deals']?.selectedServices || [];

    try {
      // Load hotel and room data
      const [hotelsResponse, roomsResponse, dealsResponse, servicesResponse] = await Promise.all([
        fetch('/api/hotels'),
        fetch(`/api/hotels/${hotelId}/rooms`),
        fetch(`/api/hotels/${hotelId}/offers?category=deal`),
        fetch(`/api/hotels/${hotelId}/offers?category=service`)
      ]);

      const hotelsData = await hotelsResponse.json();
      const roomsData = await roomsResponse.json();
      const dealsData = await dealsResponse.json();
      const servicesData = await servicesResponse.json();

      if (hotelsData.success) {
        const selectedHotel = hotelsData.data.find(h => h.id === hotelId);
        setHotel(selectedHotel);
      }

      if (roomsData.success) {
        const selectedRoom = roomsData.data.find(r => r.id === roomId);
        setRoom(selectedRoom);
      }

      if (dealsData.success) {
        const selectedDealsData = dealsData.data.filter(d => selectedDeals.includes(d.id));
        setDeals(selectedDealsData);
      }

      if (servicesData.success) {
        const selectedServicesData = servicesData.data.filter(s => selectedServices.includes(s.id));
        setServices(selectedServicesData);
      }
    } catch (error) {
      console.error('Error loading summary data:', error);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const calculateNights = () => {
    const checkIn = state['hotel-room-date']?.checkIn;
    const checkOut = state['hotel-room-date']?.checkOut;
    if (checkIn && checkOut) {
      return Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24));
    }
    return 0;
  };

  const calculateRoomTotal = () => {
    const nights = calculateNights();
    const roomPrice = room?.price || 0;
    return nights * roomPrice;
  };

  const calculatePetFee = () => {
    const hasPet = state['customer-info']?.hasPet;
    return hasPet ? 25 : 0;
  };

  const calculateDealsTotal = () => {
    return deals.reduce((total, deal) => total + (deal.price || 0), 0);
  };

  const calculateServicesTotal = () => {
    return services.reduce((total, service) => total + (service.price || 0), 0);
  };

  const calculateSubtotal = () => {
    return calculateRoomTotal() + calculatePetFee() + calculateDealsTotal() + calculateServicesTotal();
  };

  const calculateTax = () => {
    return calculateSubtotal() * 0.08; // 8% tax
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax();
  };

  const getPaymentMethodIcon = (method) => {
    switch (method) {
      case 'credit':
        return <CreditCard className="w-4 h-4" />;
      case 'debit':
        return <CreditCard className="w-4 h-4" />;
      case 'paypal':
        return <div className="w-4 h-4 bg-blue-500 rounded text-white text-xs flex items-center justify-center">PP</div>;
      default:
        return <CreditCard className="w-4 h-4" />;
    }
  };

  const handleSubmit = () => {
    onSubmit({}); // No additional data needed for summary screen
  };

  return (
    <div className="space-y-6">
      {/* Booking Confirmation Header */}
      <Card className="bg-green-50 border-green-200">
        <CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <div>
              <h2 className="text-xl font-bold text-green-800">Ready to Confirm Your Booking</h2>
              <p className="text-green-700">Please review all details before completing your reservation.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Booking Details */}
        <div className="space-y-6">
          {/* Hotel & Room Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Hotel & Room Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {hotel && (
                <div>
                  <h3 className="font-semibold text-lg">{hotel.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <MapPin className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">{hotel.location}</span>
                  </div>
                  <div className="flex items-center gap-1 mt-2">
                    <span className="text-sm">Rating: {hotel.rating}/5</span>
                    <span className="text-sm text-gray-500">({hotel.priceRange})</span>
                  </div>
                </div>
              )}

              {room && (
                <div className="pt-4 border-t">
                  <h4 className="font-semibold">{room.name}</h4>
                  <p className="text-sm text-gray-600 mt-1">{room.description}</p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {room.amenities.map((amenity) => (
                      <Badge key={amenity} variant="outline" className="text-xs">
                        {amenity}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Dates & Duration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Dates & Duration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-600">Check-in</div>
                  <div className="font-semibold">
                    {state['hotel-room-date']?.checkIn && 
                      format(new Date(state['hotel-room-date'].checkIn), "PPP")
                    }
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Check-out</div>
                  <div className="font-semibold">
                    {state['hotel-room-date']?.checkOut && 
                      format(new Date(state['hotel-room-date'].checkOut), "PPP")
                    }
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{calculateNights()}</div>
                  <div className="text-sm text-gray-600">nights</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Guest Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Guest Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div>
                  <div className="text-sm text-gray-600">Name</div>
                  <div className="font-semibold">
                    {state['customer-info']?.firstName} {state['customer-info']?.lastName}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Email</div>
                  <div className="font-semibold">{state['customer-info']?.email}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Phone</div>
                  <div className="font-semibold">{state['customer-info']?.phone}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Pet Information */}
          {state['customer-info']?.hasPet && state['pet-info'] && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PawPrint className="w-5 h-5" />
                  Pet Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div>
                    <div className="text-sm text-gray-600">Pet Name</div>
                    <div className="font-semibold">{state['pet-info']?.petName}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Type</div>
                    <div className="font-semibold capitalize">{state['pet-info']?.petType}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-gray-600">Weight</div>
                      <div className="font-semibold">{state['pet-info']?.petWeight} lbs</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Age</div>
                      <div className="font-semibold">{state['pet-info']?.petAge} years</div>
                    </div>
                  </div>
                  {state['pet-info']?.specialNeeds && (
                    <div>
                      <div className="text-sm text-gray-600">Special Needs</div>
                      <div className="font-semibold">{state['pet-info']?.specialNeeds}</div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Payment Method */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {getPaymentMethodIcon(state['customer-info']?.paymentMethod)}
                Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div>
                  <div className="text-sm text-gray-600">Method</div>
                  <div className="font-semibold capitalize">
                    {state['customer-info']?.paymentMethod === 'paypal' ? 'PayPal' : 
                     state['customer-info']?.paymentMethod === 'credit' ? 'Credit Card' : 'Debit Card'}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Cardholder</div>
                  <div className="font-semibold">{state['payment']?.cardholderName}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Pricing Breakdown */}
        <div className="space-y-6">
          {/* Pricing Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="w-5 h-5" />
                Pricing Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Room Cost */}
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-medium">Room ({calculateNights()} nights)</div>
                  <div className="text-sm text-gray-600">
                    {room?.name} @ {formatPrice(room?.price || 0)}/night
                  </div>
                </div>
                <div className="font-semibold">{formatPrice(calculateRoomTotal())}</div>
              </div>

              {/* Pet Fee */}
              {calculatePetFee() > 0 && (
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-medium">Pet Fee</div>
                    <div className="text-sm text-gray-600">One-time fee per pet</div>
                  </div>
                  <div className="font-semibold">{formatPrice(calculatePetFee())}</div>
                </div>
              )}

              {/* Deals */}
              {deals.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Gift className="w-4 h-4" />
                    <span className="font-medium">Special Deals</span>
                  </div>
                  {deals.map((deal) => (
                    <div key={deal.id} className="flex justify-between items-center ml-6 mb-1">
                      <div>
                        <div className="text-sm font-medium">{deal.name}</div>
                        <div className="text-xs text-gray-600">{deal.description}</div>
                      </div>
                      <div className="text-sm font-semibold">
                        {deal.price ? formatPrice(deal.price) : 'Free'}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Services */}
              {services.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <ShoppingBag className="w-4 h-4" />
                    <span className="font-medium">Additional Services</span>
                  </div>
                  {services.map((service) => (
                    <div key={service.id} className="flex justify-between items-center ml-6 mb-1">
                      <div>
                        <div className="text-sm font-medium">{service.name}</div>
                        <div className="text-xs text-gray-600">{service.description}</div>
                      </div>
                      <div className="text-sm font-semibold">{formatPrice(service.price)}</div>
                    </div>
                  ))}
                </div>
              )}

              <Separator />

              {/* Subtotal */}
              <div className="flex justify-between items-center">
                <div className="font-medium">Subtotal</div>
                <div className="font-semibold">{formatPrice(calculateSubtotal())}</div>
              </div>

              {/* Tax */}
              <div className="flex justify-between items-center">
                <div className="font-medium">Tax (8%)</div>
                <div className="font-semibold">{formatPrice(calculateTax())}</div>
              </div>

              <Separator />

              {/* Total */}
              <div className="flex justify-between items-center text-lg font-bold">
                <div>Total</div>
                <div className="text-blue-600">{formatPrice(calculateTotal())}</div>
              </div>
            </CardContent>
          </Card>

          {/* Booking Confirmation */}
          <Card className="bg-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-800">
                <Receipt className="w-5 h-5" />
                Booking Confirmation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm text-blue-700">
                <p>• You will receive a confirmation email with all booking details</p>
                <p>• Check-in time: {hotel?.checkInTime || '3:00 PM'}</p>
                <p>• Check-out time: {hotel?.checkOutTime || '11:00 AM'}</p>
                <p>• Cancellation policy: Free cancellation up to 24 hours before check-in</p>
                <p>• Your payment will be processed immediately upon confirmation</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-8">
        <Button
          type="button"
          variant="outline"
          onClick={onPrevious}
          disabled={isLoading}
        >
          Previous
        </Button>
        
        <Button
          onClick={handleSubmit}
          disabled={isLoading}
          className="bg-green-600 hover:bg-green-700"
        >
          {isLoading ? 'Processing...' : 'Complete Booking'}
        </Button>
      </div>
    </div>
  );
}