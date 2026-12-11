import React, { useState } from 'react'
import { Layout, Button, GlassCard, Input, Badge } from '@/components/Common'
import { CreditCard, Wallet, History } from 'lucide-react'

/**
 * Payment Page
 * Payment method selection and processing
 */
const Payment = () => {
  const [paymentMethod, setPaymentMethod] = useState('wallet')
  const [isProcessing, setIsProcessing] = useState(false)

  const fare = 250
  const tax = 50
  const discount = 25
  const total = fare + tax - discount

  const handlePayment = async () => {
    setIsProcessing(true)
    setTimeout(() => {
      alert('Payment successful!')
      setIsProcessing(false)
    }, 2000)
  }

  return (
    <Layout role="passenger">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Payment</h1>

        {/* Fare Breakdown */}
        <GlassCard className="mb-6">
          <h2 className="text-lg font-semibold mb-4">Fare Details</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Base Fare (8 km)</span>
              <span className="font-semibold">₹{fare}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Taxes & Charges</span>
              <span className="font-semibold">₹{tax}</span>
            </div>
            <div className="flex justify-between text-green-600">
              <span>Discount Coupon (CODE10)</span>
              <span className="font-semibold">-₹{discount}</span>
            </div>
            <div className="border-t border-gray-200 dark:border-gray-700 pt-3 mt-3">
              <div className="flex justify-between text-lg font-bold">
                <span>Total Amount</span>
                <span className="text-primary-600">₹{total}</span>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Payment Methods */}
        <GlassCard className="mb-6">
          <h2 className="text-lg font-semibold mb-4">Select Payment Method</h2>
          
          <div className="space-y-3">
            {/* Wallet */}
            <button
              onClick={() => setPaymentMethod('wallet')}
              className={`w-full p-4 rounded-glass border-2 transition-all text-left ${
                paymentMethod === 'wallet'
                  ? 'border-primary-500 glass'
                  : 'border-gray-200 dark:border-gray-700'
              }`}
            >
              <div className="flex items-center gap-3">
                <Wallet size={20} />
                <div className="flex-1">
                  <p className="font-semibold">GoRide Wallet</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Balance: ₹500</p>
                </div>
                <Badge variant="success">Recommended</Badge>
              </div>
            </button>

            {/* Credit Card */}
            <button
              onClick={() => setPaymentMethod('card')}
              className={`w-full p-4 rounded-glass border-2 transition-all text-left ${
                paymentMethod === 'card'
                  ? 'border-primary-500 glass'
                  : 'border-gray-200 dark:border-gray-700'
              }`}
            >
              <div className="flex items-center gap-3">
                <CreditCard size={20} />
                <div className="flex-1">
                  <p className="font-semibold">Credit/Debit Card</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Visa • ••••4242</p>
                </div>
              </div>
            </button>

            {/* UPI */}
            <button
              onClick={() => setPaymentMethod('upi')}
              className={`w-full p-4 rounded-glass border-2 transition-all text-left ${
                paymentMethod === 'upi'
                  ? 'border-primary-500 glass'
                  : 'border-gray-200 dark:border-gray-700'
              }`}
            >
              <div className="flex items-center gap-3">
                <CreditCard size={20} />
                <div className="flex-1">
                  <p className="font-semibold">UPI</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Google Pay • PhonePe • Paytm</p>
                </div>
              </div>
            </button>
          </div>
        </GlassCard>

        {/* Coupon */}
        <GlassCard className="mb-6">
          <h2 className="text-lg font-semibold mb-4">Apply Coupon</h2>
          <div className="flex gap-3">
            <Input placeholder="Enter coupon code" value="CODE10" readOnly className="flex-1" />
            <Button variant="secondary">Apply</Button>
          </div>
        </GlassCard>

        {/* Pay Button */}
        <Button
          variant="primary"
          size="xl"
          onClick={handlePayment}
          disabled={isProcessing}
          className="w-full"
        >
          {isProcessing ? 'Processing...' : `Pay ₹${total}`}
        </Button>

        <p className="text-center text-xs text-gray-500 dark:text-gray-500 mt-4">
          Your payment is secure and encrypted
        </p>
      </div>
    </Layout>
  )
}

export default Payment
