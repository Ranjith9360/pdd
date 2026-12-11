import io from 'socket.io-client'

<<<<<<< HEAD
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || window.location.origin
=======
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'
>>>>>>> 0e07aaab44ed0a43a38a07b7c52f8f589445ca2c

let socket = null

/**
 * Initialize Socket.io connection for real-time features
 * @param {string} userId - User ID for socket authentication
 * @returns {Socket} Socket instance
 */
export const initializeSocket = (userId) => {
  if (socket?.connected) {
    return socket
  }

  socket = io(SOCKET_URL, {
    auth: {
      token: localStorage.getItem('authToken'),
      userId,
    },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
  })

  socket.on('connect', () => {
    console.log('Socket connected:', socket.id)
  })

  socket.on('disconnect', () => {
    console.log('Socket disconnected')
  })

  socket.on('error', (error) => {
    console.error('Socket error:', error)
  })

  return socket
}

/**
 * Get socket instance
 * @returns {Socket} Socket instance
 */
export const getSocket = () => {
  if (!socket) {
    throw new Error('Socket not initialized. Call initializeSocket first.')
  }
  return socket
}

/**
 * Close socket connection
 */
export const closeSocket = () => {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}

/**
 * Listen for real-time ride updates
 * @param {function} callback - Callback function for ride updates
 * @returns {function} Unsubscribe function
 */
export const listenForRideUpdates = (callback) => {
  const socketInstance = getSocket()
  
  const handleRideUpdate = (data) => {
    callback(data)
  }

  socketInstance.on('ride:update', handleRideUpdate)

  return () => {
    socketInstance.off('ride:update', handleRideUpdate)
  }
}

/**
 * Listen for driver location updates
 * @param {string} rideId - Ride ID
 * @param {function} callback - Callback function for location updates
 * @returns {function} Unsubscribe function
 */
export const listenForDriverLocation = (rideId, callback) => {
  const socketInstance = getSocket()
  
  const handleLocationUpdate = (data) => {
    callback(data)
  }

  socketInstance.on(`driver:location:${rideId}`, handleLocationUpdate)

  return () => {
    socketInstance.off(`driver:location:${rideId}`, handleLocationUpdate)
  }
}

/**
 * Listen for messages
 * @param {string} rideId - Ride ID
 * @param {function} callback - Callback function for messages
 * @returns {function} Unsubscribe function
 */
export const listenForMessages = (rideId, callback) => {
  const socketInstance = getSocket()
  
  const handleMessage = (data) => {
    callback(data)
  }

  socketInstance.on(`chat:${rideId}`, handleMessage)

  return () => {
    socketInstance.off(`chat:${rideId}`, handleMessage)
  }
}

/**
 * Emit location update
 * @param {string} rideId - Ride ID
 * @param {object} location - Location data with latitude and longitude
 */
export const emitLocationUpdate = (rideId, location) => {
  const socketInstance = getSocket()
  socketInstance.emit('location:update', { rideId, ...location })
}

/**
 * Emit message
 * @param {string} rideId - Ride ID
 * @param {string} message - Message text
 */
export const emitMessage = (rideId, message) => {
  const socketInstance = getSocket()
  socketInstance.emit('message:send', { rideId, message })
}

export default socket
