import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout, Button, GlassCard, Badge } from '@/components/Common'
import { Wallet as WalletIcon, ArrowLeft, ArrowUpRight, ArrowDownLeft, Plus, CreditCard, Award, CheckCircle } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import toast from 'react-hot-toast'
import API from '../utils/api'

const Wallet = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [balance, setBalance] = useState(500)
  const [transactions, setTransactions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [addAmount, setAddAmount] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchWalletDetails = async () => {
    if (!user?._id) return
    try {
      setIsLoading(true)
      const { data } = await API.get(`/users/${user._id}/wallet`)
      setBalance(data.balance !== undefined ? data.balance : 500)
      setTransactions(data.transactions || [])
    } catch (error) {
      console.error('Failed to load wallet data:', error)
      toast.error('Could not fetch wallet details')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchWalletDetails()
  }, [user])

  const handleAddFunds = async (e) => {
    e.preventDefault()
    const amt = parseFloat(addAmount)
    if (isNaN(amt) || amt <= 0) {
      return toast.error('Please enter a valid amount')
    }

    try {
      setIsSubmitting(true)
      const { data } = await API.post(`/users/${user._id}/wallet/add`, { amount: amt })
      setBalance(data.balance)
      setTransactions(data.transactions || [])
      toast.success(`Successfully added ₹${amt} to your wallet!`)
      setShowAddModal(false)
      setAddAmount('')
    } catch (error) {
      toast.error('Failed to add money. Try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const quickTopUp = async (amount) => {
    try {
      setIsSubmitting(true)
      const { data } = await API.post(`/users/${user._id}/wallet/add`, { amount })
      setBalance(data.balance)
      setTransactions(data.transactions || [])
      toast.success(`Successfully added ₹${amount} to your wallet!`)
    } catch (error) {
      toast.error('Failed to top up')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Layout>
      <div className="min-h-screen bg-[#070913] pt-6 pb-24 px-4 sm:px-6">
        <div className="max-w-md mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate(-1)}
              className="p-2 bg-slate-900/80 border border-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-white">GoRide Pay</h1>
              <p className="text-xs text-slate-500">Virtual ledger & smart fare payment</p>
            </div>
          </div>

          {/* Main Card */}
          <GlassCard className="relative overflow-hidden border border-blue-500/20 shadow-blue-500/5">
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-blue-600/10 rounded-full blur-2xl"></div>
            
            <div className="space-y-4 relative">
              <div className="flex items-center justify-between">
                <div className="bg-blue-600/10 p-2.5 rounded-xl border border-blue-500/30">
                  <WalletIcon className="w-6 h-6 text-blue-400" />
                </div>
                <Badge variant="primary" className="bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  Campus Wallet
                </Badge>
              </div>

              <div>
                <p className="text-xs text-slate-400 font-medium">Available Balance</p>
                <h2 className="text-4xl font-extrabold text-white mt-1">
                  ₹{isLoading ? '...' : balance}
                </h2>
              </div>

              <div className="pt-4 flex gap-3">
                <Button 
                  onClick={() => setShowAddModal(true)} 
                  variant="primary" 
                  className="flex-1 py-3 flex items-center justify-center gap-2 rounded-xl text-sm"
                  disabled={isLoading}
                >
                  <Plus className="w-4 h-4" /> Add Money
                </Button>
              </div>
            </div>
          </GlassCard>

          {/* Quick Recharge */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Quick Top-Up</h3>
            <div className="grid grid-cols-3 gap-3">
              {[100, 200, 500].map((amt) => (
                <button
                  key={amt}
                  disabled={isSubmitting || isLoading}
                  onClick={() => quickTopUp(amt)}
                  className="py-3 px-4 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-blue-500/40 text-slate-300 hover:text-white font-bold text-sm transition-all duration-300 active:scale-95"
                >
                  +₹{amt}
                </button>
              ))}
            </div>
          </div>

          {/* Transactions List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Transactions History</h3>
              <span className="text-[10px] text-slate-500">{transactions.length} items</span>
            </div>

            {isLoading ? (
              <div className="text-center py-8 text-slate-500 text-sm">Loading transaction details...</div>
            ) : transactions.length === 0 ? (
              <GlassCard className="text-center py-8 border border-slate-800">
                <p className="text-slate-500 text-sm">No transactions yet.</p>
                <p className="text-xs text-slate-600 mt-1">Your welcome bonus of ₹500 should appear soon.</p>
              </GlassCard>
            ) : (
              <div className="space-y-2">
                {transactions.map((tx, idx) => {
                  const isCredit = tx.type === 'credit';
                  return (
                    <div 
                      key={tx.id || idx} 
                      className="p-4 bg-slate-900/30 border border-slate-900 rounded-2xl flex items-center justify-between hover:bg-slate-900/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl ${isCredit ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                          {isCredit ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-200">{tx.description || 'Wallet Transaction'}</h4>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            {tx.date ? new Date(tx.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                          </p>
                        </div>
                      </div>
                      <span className={`font-extrabold text-sm ${isCredit ? 'text-emerald-400' : 'text-slate-300'}`}>
                        {isCredit ? '+' : '-'}₹{tx.amount}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Money Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-sm bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-blue-500" /> Top-Up Coins
              </h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddFunds} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Amount (₹)</label>
                <input
                  type="number"
                  placeholder="Enter amount (e.g. 350)"
                  value={addAmount}
                  onChange={(e) => setAddAmount(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                  required
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 bg-slate-900 rounded-xl text-slate-300 text-sm font-bold border border-slate-850 hover:bg-slate-850 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-500 transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? 'Processing...' : 'Confirm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}

export default Wallet;
