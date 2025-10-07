"use client";

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/core/ui/card';
import { Button } from '@/core/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/core/ui/select';
import { Calendar } from '@/core/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/core/ui/popover';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/core/ui/form';
import { Form } from '@/core/ui/form';
import { Badge } from '@/core/ui/badge';
import { CalendarIcon, MapPin, Star, Wifi, Car, Waves } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

// Validation schema for this screen
const hotelRoomDateSchema = z.object({
  hotelId: z.string().min(1, "Please select a hotel"),
  roomId: z.string().min(1, "Please select a room"),
  checkIn: z.date({ required_error: "Please select check-in date" }),
  checkOut: z.date({ required_error: "Please select check-out date" }),
});

export default function HotelRoomDateScreen({ state, onNext, onPrevious, isLoading, isLastStep }) {
  const [hotels, setHotels] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [loadingHotels, setLoadingHotels] = useState(false);
  const [loadingRooms, setLoadingRooms] = useState(false);

  // Initialize form with existing data
  const form = useForm({
    resolver: zodResolver(hotelRoomDateSchema),
    defaultValues: {
      hotelId: state['hotel-room-date']?.hotelId || '',
      roomId: state['hotel-room-date']?.roomId || '',
      checkIn: state['hotel-room-date']?.checkIn ? new Date(state['hotel-room-date'].checkIn) : undefined,
      checkOut: state['hotel-room-date']?.checkOut ? new Date(state['hotel-room-date'].checkOut) : undefined,
    },
  });

  // Load hotels on component mount
  useEffect(() => {
    loadHotels();
  }, []);

  // Load rooms when hotel is selected
  useEffect(() => {
    const hotelId = form.watch('hotelId');
    if (hotelId) {
      loadRooms(hotelId);
      const hotel = hotels.find(h => h.id === hotelId);
      setSelectedHotel(hotel);
    }
  }, [form.watch('hotelId'), hotels]);

  const loadHotels = async () => {
    setLoadingHotels(true);
    try {
      const response = await fetch('/api/hotels');
      const data = await response.json();
      if (data.success) {
        setHotels(data.data);
      }
    } catch (error) {
      console.error('Error loading hotels:', error);
    } finally {
      setLoadingHotels(false);
    }
  };

  const loadRooms = async (hotelId) => {
    setLoadingRooms(true);
    try {
      const response = await fetch(`/api/hotels/${hotelId}/rooms`);
      const data = await response.json();
      if (data.success) {
        setRooms(data.data);
      }
    } catch (error) {
      console.error('Error loading rooms:', error);
    } finally {
      setLoadingRooms(false);
    }
  };

  const getAmenityIcon = (amenity) => {
    switch (amenity.toLowerCase()) {
      case 'wifi':
        return <Wifi className="w-4 h-4" />;
      case 'parking':
        return <Car className="w-4 h-4" />;
      case 'beach access':
        return <Waves className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const handleSubmit = (data) => {
    // Convert dates to ISO strings for storage
    const formData = {
      ...data,
      checkIn: data.checkIn.toISOString(),
      checkOut: data.checkOut.toISOString(),
    };
    onNext(formData);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Select Hotel & Room</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Hotel Selection */}
            <FormField
              control={form.control}
              name="hotelId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Choose a Hotel</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a hotel" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {loadingHotels ? (
                        <SelectItem value="loading" disabled>Loading hotels...</SelectItem>
                      ) : (
                        hotels.map((hotel) => (
                          <SelectItem key={hotel.id} value={hotel.id}>
                            <div className="flex items-center gap-2">
                              <span>{hotel.name}</span>
                              <Badge variant="outline" className="text-xs">
                                {hotel.location}
                              </Badge>
                            </div>
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Selected Hotel Details */}
            {selectedHotel && (
              <Card className="bg-gray-50">
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-lg">{selectedHotel.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <MapPin className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-600">{selectedHotel.location}</span>
                      </div>
                      <div className="flex items-center gap-1 mt-2">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm">{selectedHotel.rating}</span>
                        <span className="text-sm text-gray-500">({selectedHotel.priceRange})</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-2">{selectedHotel.description}</p>
                      <div className="flex flex-wrap gap-1 mt-3">
                        {selectedHotel.amenities.map((amenity) => (
                          <Badge key={amenity} variant="secondary" className="text-xs">
                            {getAmenityIcon(amenity)}
                            <span className="ml-1">{amenity}</span>
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Room Selection */}
            {selectedHotel && (
              <FormField
                control={form.control}
                name="roomId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Choose a Room</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a room" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {loadingRooms ? (
                          <SelectItem value="loading" disabled>Loading rooms...</SelectItem>
                        ) : (
                          rooms.map((room) => (
                            <SelectItem key={room.id} value={room.id}>
                              <div className="flex items-center justify-between w-full">
                                <div>
                                  <span className="font-medium">{room.name}</span>
                                  <div className="text-sm text-gray-500">
                                    {room.bedType} • {room.size} • Up to {room.maxOccupancy} guests
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="font-semibold">${room.price}</div>
                                  <div className="text-sm text-gray-500">per night</div>
                                </div>
                              </div>
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Selected Room Details */}
            {form.watch('roomId') && (
              (() => {
                const selectedRoom = rooms.find(r => r.id === form.watch('roomId'));
                return selectedRoom ? (
                  <Card className="bg-blue-50">
                    <CardContent className="pt-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold">{selectedRoom.name}</h3>
                          <p className="text-sm text-gray-600 mt-1">{selectedRoom.description}</p>
                          <div className="text-sm text-gray-600 mt-2">
                            <div>Bed: {selectedRoom.bedType}</div>
                            <div>Size: {selectedRoom.size}</div>
                            <div>Max Occupancy: {selectedRoom.maxOccupancy} guests</div>
                          </div>
                          <div className="flex flex-wrap gap-1 mt-3">
                            {selectedRoom.amenities.map((amenity) => (
                              <Badge key={amenity} variant="outline" className="text-xs">
                                {amenity}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-blue-600">${selectedRoom.price}</div>
                          <div className="text-sm text-gray-500">per night</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ) : null;
              })()
            )}
          </CardContent>
        </Card>

        {/* Date Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Select Dates</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Check-in Date */}
              <FormField
                control={form.control}
                name="checkIn"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Check-in Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date < new Date()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Check-out Date */}
              <FormField
                control={form.control}
                name="checkOut"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Check-out Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => {
                            const checkIn = form.watch('checkIn');
                            return date <= (checkIn || new Date());
                          }}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Date Summary */}
            {form.watch('checkIn') && form.watch('checkOut') && (
              <Card className="bg-green-50">
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-gray-600">Check-in</div>
                      <div className="font-medium">{format(form.watch('checkIn'), "PPP")}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm text-gray-600">Duration</div>
                      <div className="font-medium">
                        {Math.ceil((form.watch('checkOut') - form.watch('checkIn')) / (1000 * 60 * 60 * 24))} nights
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-600">Check-out</div>
                      <div className="font-medium">{format(form.watch('checkOut'), "PPP")}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>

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
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? 'Processing...' : 'Next'}
          </Button>
        </div>
      </form>
    </Form>
  );
}