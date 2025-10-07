"use client";

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/core/ui/card';
import { Button } from '@/core/ui/button';
import { Input } from '@/core/ui/input';
import { RadioGroup, RadioGroupItem } from '@/core/ui/radio-group';
import { Checkbox } from '@/core/ui/checkbox';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/core/ui/form';
import { Form } from '@/core/ui/form';
import { Badge } from '@/core/ui/badge';
import { User, Mail, Phone, CreditCard, PawPrint } from 'lucide-react';

// Validation schema for this screen
const customerInfoSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  hasPet: z.boolean(),
  paymentMethod: z.enum(["credit", "debit", "paypal"], {
    required_error: "Please select a payment method"
  }),
});

export default function CustomerInfoScreen({ state, onNext, onPrevious, isLoading, isLastStep }) {
  // Initialize form with existing data
  const form = useForm({
    resolver: zodResolver(customerInfoSchema),
    defaultValues: {
      firstName: state['customer-info']?.firstName || '',
      lastName: state['customer-info']?.lastName || '',
      email: state['customer-info']?.email || '',
      phone: state['customer-info']?.phone || '',
      hasPet: state['customer-info']?.hasPet || false,
      paymentMethod: state['customer-info']?.paymentMethod || '',
    },
  });

  const handleSubmit = (data) => {
    onNext(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Customer Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Name Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your first name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your last name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      Email Address
                    </FormLabel>
                    <FormControl>
                      <Input 
                        type="email" 
                        placeholder="your.email@example.com" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      Phone Number
                    </FormLabel>
                    <FormControl>
                      <Input 
                        type="tel" 
                        placeholder="(555) 123-4567" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        {/* Pet Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PawPrint className="w-5 h-5" />
              Pet Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="hasPet"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>
                      I will be bringing a pet
                    </FormLabel>
                    <p className="text-sm text-muted-foreground">
                      Please let us know if you'll be bringing a pet so we can prepare accordingly.
                    </p>
                  </div>
                </FormItem>
              )}
            />
            
            {form.watch('hasPet') && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <PawPrint className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-800">Pet-Friendly Stay</span>
                </div>
                <p className="text-sm text-blue-700">
                  Great! We'll collect detailed information about your pet in the next step to ensure 
                  they have a comfortable stay. Please note that additional pet fees may apply.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Payment Method Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Payment Method
            </CardTitle>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="paymentMethod"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>How would you like to pay?</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="flex flex-col space-y-1"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="credit" id="credit" />
                        <FormLabel htmlFor="credit" className="flex items-center gap-2 cursor-pointer">
                          <div className="w-8 h-5 bg-gradient-to-r from-blue-600 to-blue-800 rounded flex items-center justify-center">
                            <span className="text-white text-xs font-bold">CC</span>
                          </div>
                          Credit Card
                          <Badge variant="secondary" className="text-xs">Most Popular</Badge>
                        </FormLabel>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="debit" id="debit" />
                        <FormLabel htmlFor="debit" className="flex items-center gap-2 cursor-pointer">
                          <div className="w-8 h-5 bg-gradient-to-r from-green-600 to-green-800 rounded flex items-center justify-center">
                            <span className="text-white text-xs font-bold">DC</span>
                          </div>
                          Debit Card
                        </FormLabel>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="paypal" id="paypal" />
                        <FormLabel htmlFor="paypal" className="flex items-center gap-2 cursor-pointer">
                          <div className="w-8 h-5 bg-blue-500 rounded flex items-center justify-center">
                            <span className="text-white text-xs font-bold">PP</span>
                          </div>
                          PayPal
                          <Badge variant="outline" className="text-xs">Secure</Badge>
                        </FormLabel>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Payment Method Info */}
            {form.watch('paymentMethod') && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-600">
                  {form.watch('paymentMethod') === 'credit' && (
                    <div>
                      <p className="font-medium mb-1">Credit Card Payment</p>
                      <p>You'll be redirected to a secure payment page to enter your card details. 
                      Your card will be charged at the time of booking.</p>
                    </div>
                  )}
                  {form.watch('paymentMethod') === 'debit' && (
                    <div>
                      <p className="font-medium mb-1">Debit Card Payment</p>
                      <p>You'll be redirected to a secure payment page to enter your card details. 
                      The amount will be debited from your account at the time of booking.</p>
                    </div>
                  )}
                  {form.watch('paymentMethod') === 'paypal' && (
                    <div>
                      <p className="font-medium mb-1">PayPal Payment</p>
                      <p>You'll be redirected to PayPal to complete your payment securely. 
                      You can pay with your PayPal balance or linked bank account.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Summary of Selected Options */}
        <Card className="bg-gray-50">
          <CardHeader>
            <CardTitle className="text-lg">Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Pet Stay:</span>
                <span className="font-medium">
                  {form.watch('hasPet') ? 'Yes' : 'No'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Payment Method:</span>
                <span className="font-medium capitalize">
                  {form.watch('paymentMethod') ? 
                    form.watch('paymentMethod').replace('paypal', 'PayPal') : 
                    'Not selected'
                  }
                </span>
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