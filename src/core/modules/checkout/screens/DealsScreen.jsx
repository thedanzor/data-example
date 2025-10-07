"use client";

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/core/ui/card';
import { Button } from '@/core/ui/button';
import { Checkbox } from '@/core/ui/checkbox';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/core/ui/form';
import { Form } from '@/core/ui/form';
import { Badge } from '@/core/ui/badge';
import { Separator } from '@/core/ui/separator';
import { 
  Gift, 
  Sparkles, 
  Car, 
  Utensils, 
  Waves, 
  Mountain, 
  Wifi, 
  Coffee,
  ShoppingBag,
  Percent,
  Clock,
  Star
} from 'lucide-react';

// Validation schema for this screen
const dealsSchema = z.object({
  selectedDeals: z.array(z.string()).optional(),
  selectedServices: z.array(z.string()).optional(),
});

export default function DealsScreen({ state, onNext, onPrevious, isLoading, isLastStep }) {
  const [deals, setDeals] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);

  const selectedHotelId = state['hotel-room-date']?.hotelId;

  // Initialize form with existing data
  const form = useForm({
    resolver: zodResolver(dealsSchema),
    defaultValues: {
      selectedDeals: state['deals']?.selectedDeals || [],
      selectedServices: state['deals']?.selectedServices || [],
    },
  });

  useEffect(() => {
    if (selectedHotelId) {
      loadOffers(selectedHotelId);
    }
  }, [selectedHotelId]);

  const loadOffers = async (hotelId) => {
    setLoading(true);
    try {
      const [dealsResponse, servicesResponse] = await Promise.all([
        fetch(`/api/hotels/${hotelId}/offers?category=deal`),
        fetch(`/api/hotels/${hotelId}/offers?category=service`)
      ]);

      const dealsData = await dealsResponse.json();
      const servicesData = await servicesResponse.json();

      if (dealsData.success) {
        setDeals(dealsData.data);
      }
      if (servicesData.success) {
        setServices(servicesData.data);
      }
    } catch (error) {
      console.error('Error loading offers:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDealIcon = (dealName) => {
    const name = dealName.toLowerCase();
    if (name.includes('early') || name.includes('advance')) return <Clock className="w-5 h-5" />;
    if (name.includes('weekend')) return <Sparkles className="w-5 h-5" />;
    if (name.includes('romance')) return <Gift className="w-5 h-5" />;
    if (name.includes('business')) return <Wifi className="w-5 h-5" />;
    if (name.includes('adventure')) return <Mountain className="w-5 h-5" />;
    if (name.includes('family')) return <Coffee className="w-5 h-5" />;
    if (name.includes('beach')) return <Waves className="w-5 h-5" />;
    return <Gift className="w-5 h-5" />;
  };

  const getServiceIcon = (serviceName) => {
    const name = serviceName.toLowerCase();
    if (name.includes('spa') || name.includes('massage')) return <Sparkles className="w-5 h-5" />;
    if (name.includes('transfer') || name.includes('car')) return <Car className="w-5 h-5" />;
    if (name.includes('meeting')) return <Wifi className="w-5 h-5" />;
    if (name.includes('equipment')) return <Mountain className="w-5 h-5" />;
    if (name.includes('tour')) return <Waves className="w-5 h-5" />;
    if (name.includes('water') || name.includes('sports')) return <Waves className="w-5 h-5" />;
    return <ShoppingBag className="w-5 h-5" />;
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const calculateTotal = () => {
    const selectedDeals = form.watch('selectedDeals') || [];
    const selectedServices = form.watch('selectedServices') || [];
    
    let total = 0;
    
    // Add deal prices (if any)
    selectedDeals.forEach(dealId => {
      const deal = deals.find(d => d.id === dealId);
      if (deal && deal.price) {
        total += deal.price;
      }
    });
    
    // Add service prices
    selectedServices.forEach(serviceId => {
      const service = services.find(s => s.id === serviceId);
      if (service && service.price) {
        total += service.price;
      }
    });
    
    return total;
  };

  const handleSubmit = (data) => {
    onNext(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="w-5 h-5" />
              Special Deals & Packages
            </CardTitle>
            <p className="text-sm text-gray-600">
              Enhance your stay with our exclusive deals and packages.
            </p>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="text-gray-500">Loading deals...</div>
              </div>
            ) : deals.length > 0 ? (
              <FormField
                control={form.control}
                name="selectedDeals"
                render={({ field }) => (
                  <FormItem>
                    <div className="space-y-4">
                      {deals.map((deal) => (
                        <div key={deal.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                          <div className="flex items-start gap-3">
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(deal.id) || false}
                                onCheckedChange={(checked) => {
                                  const currentValue = field.value || [];
                                  if (checked) {
                                    field.onChange([...currentValue, deal.id]);
                                  } else {
                                    field.onChange(currentValue.filter(id => id !== deal.id));
                                  }
                                }}
                              />
                            </FormControl>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                {getDealIcon(deal.name)}
                                <h3 className="font-semibold">{deal.name}</h3>
                                {deal.discount > 0 && (
                                  <Badge variant="destructive" className="text-xs">
                                    <Percent className="w-3 h-3 mr-1" />
                                    {deal.discount}% OFF
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-gray-600 mb-2">{deal.description}</p>
                              <div className="flex items-center gap-4 text-sm text-gray-500">
                                {deal.minStay && (
                                  <span>Min. {deal.minStay} nights</span>
                                )}
                                {deal.includes && (
                                  <div className="flex items-center gap-1">
                                    <span>Includes:</span>
                                    <div className="flex gap-1">
                                      {deal.includes.map((item, index) => (
                                        <Badge key={index} variant="outline" className="text-xs">
                                          {item}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                            {deal.price && (
                              <div className="text-right">
                                <div className="font-semibold text-lg">
                                  {formatPrice(deal.price)}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {deal.duration || 'One time'}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : (
              <div className="text-center py-8 text-gray-500">
                No special deals available for this hotel.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" />
              Additional Services
            </CardTitle>
            <p className="text-sm text-gray-600">
              Add extra services to make your stay even more enjoyable.
            </p>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="text-gray-500">Loading services...</div>
              </div>
            ) : services.length > 0 ? (
              <FormField
                control={form.control}
                name="selectedServices"
                render={({ field }) => (
                  <FormItem>
                    <div className="space-y-4">
                      {services.map((service) => (
                        <div key={service.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                          <div className="flex items-start gap-3">
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(service.id) || false}
                                onCheckedChange={(checked) => {
                                  const currentValue = field.value || [];
                                  if (checked) {
                                    field.onChange([...currentValue, service.id]);
                                  } else {
                                    field.onChange(currentValue.filter(id => id !== service.id));
                                  }
                                }}
                              />
                            </FormControl>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                {getServiceIcon(service.name)}
                                <h3 className="font-semibold">{service.name}</h3>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">{service.description}</p>
                              {service.duration && (
                                <div className="text-sm text-gray-500">
                                  Duration: {service.duration}
                                </div>
                              )}
                            </div>
                            <div className="text-right">
                              <div className="font-semibold text-lg">
                                {formatPrice(service.price)}
                              </div>
                              <div className="text-sm text-gray-500">
                                {service.duration || 'One time'}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : (
              <div className="text-center py-8 text-gray-500">
                No additional services available for this hotel.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Selected Items Summary */}
        {(form.watch('selectedDeals')?.length > 0 || form.watch('selectedServices')?.length > 0) && (
          <Card className="bg-blue-50">
            <CardHeader>
              <CardTitle className="text-blue-800">Selected Items Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {form.watch('selectedDeals')?.map(dealId => {
                  const deal = deals.find(d => d.id === dealId);
                  return deal ? (
                    <div key={dealId} className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        {getDealIcon(deal.name)}
                        <span className="text-sm font-medium">{deal.name}</span>
                        <Badge variant="outline" className="text-xs">Deal</Badge>
                      </div>
                      <span className="text-sm font-semibold">
                        {deal.price ? formatPrice(deal.price) : 'Free'}
                      </span>
                    </div>
                  ) : null;
                })}
                
                {form.watch('selectedServices')?.map(serviceId => {
                  const service = services.find(s => s.id === serviceId);
                  return service ? (
                    <div key={serviceId} className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        {getServiceIcon(service.name)}
                        <span className="text-sm font-medium">{service.name}</span>
                        <Badge variant="outline" className="text-xs">Service</Badge>
                      </div>
                      <span className="text-sm font-semibold">
                        {formatPrice(service.price)}
                      </span>
                    </div>
                  ) : null;
                })}
                
                <Separator />
                <div className="flex justify-between items-center font-semibold">
                  <span>Total Additional Cost:</span>
                  <span className="text-lg">{formatPrice(calculateTotal())}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recommendations */}
        <Card className="bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <Star className="w-5 h-5" />
              Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-green-700">
              <p>• All deals and services can be added or removed after booking</p>
              <p>• Some services may require advance booking - contact the hotel directly</p>
              <p>• Package deals often provide better value than individual services</p>
              <p>• Services are subject to availability and may vary by season</p>
            </div>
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