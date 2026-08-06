import React, { useState } from 'react'
import { Layout, Button, GlassCard, Input, Avatar } from '@/components/Common'
import { Send, Phone } from 'lucide-react'

/**
 * Chat Screen
 * Real-time messaging between passenger and driver
 */
const Chat = () => {
  const [messages, setMessages] = useState([
    { id: 1, sender: 'driver', name: 'Rajesh', message: 'Hi, I am 5 minutes away', time: '2:30 PM' },
    { id: 2, sender: 'passenger', message: 'Great, thanks!', time: '2:31 PM' },
    { id: 3, sender: 'driver', name: 'Rajesh', message: 'I can see your location', time: '2:32 PM' },
  ])
  const [newMessage, setNewMessage] = useState('')

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      setMessages([...messages, {
        id: messages.length + 1,
        sender: 'passenger',
        message: newMessage,
        time: new Date().toLocaleTimeString(),
      }])
      setNewMessage('')
    }
  }

  return (
    <Layout role="passenger">
      <div className="max-w-2xl mx-auto flex flex-col h-[calc(100vh-200px)]">
        {/* Header */}
        <GlassCard className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar name="Rajesh Kumar" size="md" />
            <div>
              <p className="font-semibold">Rajesh Kumar</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Online • Ride ID: #GR123456</p>
            </div>
          </div>
          <Button variant="ghost" className="p-2">
            <Phone size={20} />
          </Button>
        </GlassCard>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto mb-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'passenger' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs px-4 py-2 rounded-2xl ${
                  msg.sender === 'passenger'
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white'
                }`}
              >
                {msg.sender === 'driver' && msg.name && (
                  <p className="text-xs font-semibold mb-1 opacity-75">{msg.name}</p>
                )}
                <p>{msg.message}</p>
                <p className="text-xs opacity-70 mt-1">{msg.time}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="flex gap-2">
          <Input
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            className="flex-1"
          />
          <Button
            variant="primary"
            className="px-4"
            onClick={handleSendMessage}
          >
            <Send size={20} />
          </Button>
        </div>
      </div>
    </Layout>
  )
}

export default Chat
