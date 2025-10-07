"use client";

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/core/ui/card';
import { Button } from '@/core/ui/button';
import { Input } from '@/core/ui/input';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/core/ui/form';
import { Form } from '@/core/ui/form';
import { Badge } from '@/core/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/core/ui/radio-group';
import { CreditCard, Lock, Shield, Eye, EyeOff, MapPin, Wallet } from 'lucide-react';

// Validation schema for this screen
const paymentSchema = z.object({
  paymentMethod: z.enum(['credit', 'debit', 'paypal', 'pay-on-location'], {
    required_error: "Please select a payment method",
  }),
  cardNumber: z.string().optional(),
  expiryDate: z.string().optional(),
  cvv: z.string().optional(),
  cardholderName: z.string().min(2, "Please enter cardholder name"),
  billingAddress: z.string().min(5, "Please enter billing address"),
}).refine((data) => {
  // If payment method is not pay-on-location, require card details
  if (data.paymentMethod !== 'pay-on-location') {
    return data.cardNumber && data.cardNumber.length >= 16 &&
           data.expiryDate && data.expiryDate.match(/^(0[1-9]|1[0-2])\/\d{2}$/) &&
           data.cvv && data.cvv.length >= 3;
  }
  return true;
}, {
  message: "Please enter valid card details",
  path: ["cardNumber"],
});

export default function PaymentScreen({ state, onNext, onPrevious, isLoading, isLastStep }) {
  const [showCardNumber, setShowCardNumber] = useState(false);
  const [showCvv, setShowCvv] = useState(false);

  // Initialize form with existing data
  const form = useForm({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      paymentMethod: state['payment']?.paymentMethod || 'credit',
      cardNumber: state['payment']?.cardNumber || '',
      expiryDate: state['payment']?.expiryDate || '',
      cvv: state['payment']?.cvv || '',
      cardholderName: state['payment']?.cardholderName || '',
      billingAddress: state['payment']?.billingAddress || '',
    },
  });

  const selectedPaymentMethod = form.watch('paymentMethod');

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiryDate = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const getCardType = (cardNumber) => {
    const number = cardNumber.replace(/\s/g, '');
    if (number.startsWith('4')) return 'Visa';
    if (number.startsWith('5') || number.startsWith('2')) return 'Mastercard';
    if (number.startsWith('3')) return 'American Express';
    if (number.startsWith('6')) return 'Discover';
    return 'Card';
  };

  const maskCardNumber = (cardNumber) => {
    const cleaned = cardNumber.replace(/\s/g, '');
    if (cleaned.length <= 4) return cleaned;
    return '**** **** **** ' + cleaned.slice(-4);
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
              <CreditCard className="w-5 h-5" />
              Payment Information
            </CardTitle>
            <p className="text-sm text-gray-600">
              Your payment information is encrypted and secure.
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Payment Method Selection */}
            <FormField
              control={form.control}
              name="paymentMethod"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payment Method</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="grid grid-cols-1 md:grid-cols-2 gap-4"
                    >
                      <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50">
                        <RadioGroupItem value="credit" id="credit" />
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-4 h-4" />
                          <label htmlFor="credit" className="text-sm font-medium cursor-pointer">
                            Credit Card
                          </label>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50">
                        <RadioGroupItem value="debit" id="debit" />
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-4 h-4" />
                          <label htmlFor="debit" className="text-sm font-medium cursor-pointer">
                            Debit Card
                          </label>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50">
                        <RadioGroupItem value="paypal" id="paypal" />
                        <div className="flex items-center gap-2">
                          <Wallet className="w-4 h-4" />
                          <label htmlFor="paypal" className="text-sm font-medium cursor-pointer">
                            PayPal
                          </label>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50">
                        <RadioGroupItem value="pay-on-location" id="pay-on-location" />
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          <label htmlFor="pay-on-location" className="text-sm font-medium cursor-pointer">
                            Pay on Location
                          </label>
                        </div>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Card Details - Only show if not pay-on-location */}
            {selectedPaymentMethod !== 'pay-on-location' && (
              <div className="space-y-4">
                {/* Card Number */}
                <FormField
                  control={form.control}
                  name="cardNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Card Number</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            placeholder="1234 5678 9012 3456"
                            {...field}
                            onChange={(e) => {
                              const formatted = formatCardNumber(e.target.value);
                              field.onChange(formatted);
                            }}
                            maxLength={19}
                            className="pr-10"
                          />
                          <button
                            type="button"
                            onClick={() => setShowCardNumber(!showCardNumber)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {showCardNumber ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Card Type Display */}
                {form.watch('cardNumber') && (
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      {getCardType(form.watch('cardNumber'))}
                    </Badge>
                    <span className="text-sm text-gray-600">
                      {showCardNumber ? form.watch('cardNumber') : maskCardNumber(form.watch('cardNumber'))}
                    </span>
                  </div>
                )}

                {/* Expiry Date and CVV */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="expiryDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Expiry Date</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="MM/YY"
                            {...field}
                            onChange={(e) => {
                              const formatted = formatExpiryDate(e.target.value);
                              field.onChange(formatted);
                            }}
                            maxLength={5}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="cvv"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>CVV</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input
                              type={showCvv ? "text" : "password"}
                              placeholder="123"
                              {...field}
                              maxLength={4}
                              className="pr-10"
                            />
                            <button
                              type="button"
                              onClick={() => setShowCvv(!showCvv)}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                              {showCvv ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            {/* Pay on Location Content */}
            {selectedPaymentMethod === 'pay-on-location' && (
              <div className="space-y-4">
                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div className="text-sm">
                        <p className="font-medium text-blue-800 mb-2">Pay on Location</p>
                        <p className="text-blue-700 mb-3">
                          You'll pay for your booking when you arrive at the hotel. We'll need your credit card details 
                          to secure your reservation.
                        </p>
                        <div className="space-y-2 text-blue-700">
                          <p>• No charges will be made to your card until check-in</p>
                          <p>• Your card will only be charged if you don't show up (no-show policy)</p>
                          <p>• You can pay with cash, card, or other methods at the hotel</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Cardholder Name - Always required for booking security */}
            <FormField
              control={form.control}
              name="cardholderName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {selectedPaymentMethod === 'pay-on-location' ? 'Cardholder Name (for booking security)' : 'Cardholder Name'}
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="John Doe"
                      {...field}
                      onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Billing Address - Always required for booking security */}
            <FormField
              control={form.control}
              name="billingAddress"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {selectedPaymentMethod === 'pay-on-location' ? 'Billing Address (for booking security)' : 'Billing Address'}
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="123 Main St, City, State 12345"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Security Information */}
        <Card className="bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <Shield className="w-5 h-5" />
              Security & Protection
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-green-800 mb-1">SSL Encrypted</p>
                <p className="text-green-700">
                  Your payment information is protected with 256-bit SSL encryption.
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-green-800 mb-1">PCI Compliant</p>
                <p className="text-green-700">
                  We follow PCI DSS standards to ensure your card data is handled securely.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment Method Summary */}
        <Card className="bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-800">Payment Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-blue-600">Payment Method:</span>
                <span className="font-medium text-blue-800">
                  {selectedPaymentMethod === 'credit' && 'Credit Card'}
                  {selectedPaymentMethod === 'debit' && 'Debit Card'}
                  {selectedPaymentMethod === 'paypal' && 'PayPal'}
                  {selectedPaymentMethod === 'pay-on-location' && 'Pay on Location'}
                </span>
              </div>
              
              {selectedPaymentMethod === 'pay-on-location' && (
                <div className="flex justify-between">
                  <span className="text-blue-600">Payment Terms:</span>
                  <span className="font-medium text-blue-800">
                    Pay at hotel check-in
                  </span>
                </div>
              )}
              
              {form.watch('cardNumber') && selectedPaymentMethod !== 'pay-on-location' && (
                <div className="flex justify-between">
                  <span className="text-blue-600">Card Type:</span>
                  <span className="font-medium text-blue-800">
                    {getCardType(form.watch('cardNumber'))}
                  </span>
                </div>
              )}
              
              {form.watch('cardholderName') && (
                <div className="flex justify-between">
                  <span className="text-blue-600">
                    {selectedPaymentMethod === 'pay-on-location' ? 'Cardholder (Security):' : 'Cardholder:'}
                  </span>
                  <span className="font-medium text-blue-800">
                    {form.watch('cardholderName')}
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Important Notice */}
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-yellow-800 mb-1">
                  {selectedPaymentMethod === 'pay-on-location' ? 'Booking Security' : 'Payment Processing'}
                </p>
                <p className="text-yellow-700">
                  {selectedPaymentMethod === 'pay-on-location' ? (
                    <>
                      Your card details are securely stored for booking security only. 
                      No charges will be made until you check in at the hotel. 
                      If you don't show up, your card may be charged according to our no-show policy.
                    </>
                  ) : (
                    <>
                      Your card will be charged immediately upon booking confirmation. 
                      You will receive a receipt via email. If you need to cancel or modify your booking, 
                      please contact us at least 24 hours before your check-in date.
                    </>
                  )}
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