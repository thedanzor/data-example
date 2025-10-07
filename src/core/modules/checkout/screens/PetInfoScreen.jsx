"use client";

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/core/ui/card';
import { Button } from '@/core/ui/button';
import { Input } from '@/core/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/core/ui/select';
import { Textarea } from '@/core/ui/textarea';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/core/ui/form';
import { Form } from '@/core/ui/form';
import { Badge } from '@/core/ui/badge';
import { PawPrint, Heart, Shield, AlertTriangle } from 'lucide-react';

// Validation schema for this screen
const petInfoSchema = z.object({
  petName: z.string().min(1, "Please enter your pet's name"),
  petType: z.enum(["dog", "cat", "other"], {
    required_error: "Please select pet type"
  }),
  petWeight: z.number().min(1, "Please enter pet weight"),
  petAge: z.number().min(0, "Please enter pet age"),
  specialNeeds: z.string().optional(),
});

export default function PetInfoScreen({ state, onNext, onPrevious, isLoading, isLastStep }) {
  const petTypes = [
    { value: 'dog', label: 'Dog', icon: '🐕' },
    { value: 'cat', label: 'Cat', icon: '🐱' },
    { value: 'other', label: 'Other', icon: '🐾' },
  ];

  // Initialize form with existing data
  const form = useForm({
    resolver: zodResolver(petInfoSchema),
    defaultValues: {
      petName: state['pet-info']?.petName || '',
      petType: state['pet-info']?.petType || '',
      petWeight: state['pet-info']?.petWeight || 0,
      petAge: state['pet-info']?.petAge || 0,
      specialNeeds: state['pet-info']?.specialNeeds || '',
    },
  });

  const getPetTypeIcon = (type) => {
    const petType = petTypes.find(p => p.value === type);
    return petType ? petType.icon : '🐾';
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
              <PawPrint className="w-5 h-5" />
              Pet Information
            </CardTitle>
            <p className="text-sm text-gray-600">
              Please provide details about your pet to ensure they have a comfortable stay.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Pet Name */}
            <FormField
              control={form.control}
              name="petName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Heart className="w-4 h-4" />
                    Pet's Name
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter your pet's name" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Pet Type */}
            <FormField
              control={form.control}
              name="petType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pet Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select pet type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {petTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center gap-2">
                            <span>{type.icon}</span>
                            <span>{type.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Pet Weight and Age */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="petWeight"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Weight (lbs)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="Enter weight in pounds" 
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="petAge"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age (years)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="Enter age in years" 
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Special Needs */}
            <FormField
              control={form.control}
              name="specialNeeds"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    Special Needs or Requirements
                  </FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Please describe any special needs, dietary requirements, medications, or other important information about your pet..."
                      className="min-h-[100px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Pet Policies and Information */}
        <Card className="bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-800">
              <Shield className="w-5 h-5" />
              Pet Policies & Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-blue-600 text-xs">1</span>
                </div>
                <div>
                  <p className="font-medium text-blue-800">Pet Fee</p>
                  <p className="text-blue-700">A one-time pet fee of $25 per pet will be added to your reservation.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-blue-600 text-xs">2</span>
                </div>
                <div>
                  <p className="font-medium text-blue-800">Pet-Friendly Areas</p>
                  <p className="text-blue-700">Pets are welcome in designated areas. Please keep your pet on a leash in common areas.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-blue-600 text-xs">3</span>
                </div>
                <div>
                  <p className="font-medium text-blue-800">Pet Care Services</p>
                  <p className="text-blue-700">We offer pet sitting and walking services upon request. Contact the front desk for arrangements.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pet Summary */}
        {form.watch('petName') && (
          <Card className="bg-green-50">
            <CardHeader>
              <CardTitle className="text-green-800">Pet Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="text-4xl">
                  {getPetTypeIcon(form.watch('petType'))}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg text-green-800">
                    {form.watch('petName')}
                  </h3>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <Badge variant="secondary" className="text-green-700 bg-green-100">
                      {petTypes.find(p => p.value === form.watch('petType'))?.label}
                    </Badge>
                    {form.watch('petWeight') > 0 && (
                      <Badge variant="secondary" className="text-green-700 bg-green-100">
                        {form.watch('petWeight')} lbs
                      </Badge>
                    )}
                    {form.watch('petAge') > 0 && (
                      <Badge variant="secondary" className="text-green-700 bg-green-100">
                        {form.watch('petAge')} years old
                      </Badge>
                    )}
                  </div>
                  {form.watch('specialNeeds') && (
                    <div className="mt-2">
                      <p className="text-sm text-green-700">
                        <span className="font-medium">Special needs:</span> {form.watch('specialNeeds')}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Important Notice */}
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-yellow-800 mb-1">Important Notice</p>
                <p className="text-yellow-700">
                  Please ensure your pet is up-to-date on all vaccinations and is well-behaved. 
                  You are responsible for any damage caused by your pet during your stay. 
                  If you have any questions about our pet policies, please contact us before your arrival.
                </p>
              </div>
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