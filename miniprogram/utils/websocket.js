/**
 * WebSocket客户端封装
 * 支持心跳检测、自动重连、事件订阅
 */

const config = require('../config/index')
const logger = require('./logger')

/**
 * WebSocket客户端类
 */
class WebSocketClient {
  constructor() {
    this.socket = null                    // WebSocket实例
    this.isConnected = false              // 连接状态
    this.reconnectTimer = null            // 重连定时器
    this.reconnectCount = 0               // 重连次数
    this.maxReconnectCount = 5            // 最大重连次数
    this.listeners = {}                   // 事件监听器
    this.heartbeatTimer = null            // 心跳定时器
    this.heartbeatInterval = 30000        // 心跳间隔(30秒)
    this.missedHeartbeats = 0             // 丢失心跳次数
    this.maxMissedHeartbeats = 3          // 最大丢失心跳次数
    this.wsUrl = config.wsUrl             // WebSocket地址
  }

  /**
   * 建立WebSocket连接
   * @param {string} url 连接地址(可选)
   * @returns {Promise}
   */
  connect(url) {
    return new Promise((resolve, reject) => {
      const connectUrl = url || this.wsUrl
      
      this.socket = wx.connectSocket({
        url: connectUrl,
        success: () => {
          logger.info('WebSocket连接中...')
        },
        fail: (err) => {
          logger.error('WebSocket连接失败', err)
          reject(err)
        }
      })

      // 监听WebSocket打开事件
      wx.onSocketOpen(() => {
        logger.info('WebSocket连接成功')
        this.isConnected = true
        this.reconnectCount = 0
        this.startHeartbeat()
        resolve()
      })

      // 监听WebSocket消息事件
      wx.onSocketMessage((res) => {
        try {
          const data = JSON.parse(res.data)
          this.handleMessage(data)
        } catch (e) {
          logger.error('消息解析失败', e)
        }
      })

      // 监听WebSocket关闭事件
      wx.onSocketClose(() => {
        logger.info('WebSocket连接关闭')
        this.isConnected = false
        this.stopHeartbeat()
        this.reconnect()
      })

      // 监听WebSocket错误事件
      wx.onSocketError((err) => {
        logger.error('WebSocket错误', err)
        this.isConnected = false
        reject(err)
      })
    })
  }

  /**
   * 处理接收到的消息
   * @param {Object} data 消息数据
   */
  handleMessage(data) {
    const { event, payload } = data
    
    // 心跳响应处理
    if (event === 'heartbeat_response') {
      this.onHeartbeatResponse()
      return
    }
    
    // 触发对应事件的监听器
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback(payload))
    }
  }

  /**
   * 订阅事件
   * @param {string} event 事件名称
   * @param {Function} callback 回调函数
   */
  on(event, callback) {
    if (!this.listeners[event]) {
      this.listeners[event] = []
    }
    this.listeners[event].push(callback)
  }

  /**
   * 取消订阅事件
   * @param {string} event 事件名称
   * @param {Function} callback 回调函数
   */
  off(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback)
    }
  }

  /**
   * 发送消息
   * @param {string} event 事件名称
   * @param {Object} data 消息数据
   */
  emit(event, data) {
    if (this.isConnected) {
      wx.sendSocketMessage({
        data: JSON.stringify({ event, data })
      })
    }
  }

  /**
   * 启动心跳检测
   */
  startHeartbeat() {
    this.stopHeartbeat()
    this.missedHeartbeats = 0
    
    this.heartbeatTimer = setInterval(() => {
      if (this.isConnected) {
        this.missedHeartbeats++
        // 超过最大丢失次数则重连
        if (this.missedHeartbeats > this.maxMissedHeartbeats) {
          this.reconnect()
        } else {
          this.emit('heartbeat', { timestamp: Date.now() })
        }
      }
    }, this.heartbeatInterval)
  }

  /**
   * 停止心跳检测
   */
  stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }

  /**
   * 心跳响应处理
   */
  onHeartbeatResponse() {
    this.missedHeartbeats = 0
  }

  /**
   * 重连WebSocket
   */
  reconnect() {
    if (this.reconnectCount < this.maxReconnectCount) {
      this.reconnectCount++
      logger.info(`尝试重连(${this.reconnectCount}/${this.maxReconnectCount})`)
      this.reconnectTimer = setTimeout(() => {
        this.connect()
      }, 3000)
    }
  }

  /**
   * 关闭WebSocket连接
   */
  close() {
    this.stopHeartbeat()
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
    }
    if (this.socket) {
      wx.closeSocket()
    }
    this.isConnected = false
    this.listeners = {}
  }
}

// 导出单例实例
const wsClient = new WebSocketClient()
module.exports = wsClient
