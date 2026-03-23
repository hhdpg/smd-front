/**
 * 缓存工具类
 * 支持过期时间、离线操作队列
 */

// 缓存前缀
const CACHE_PREFIX = 'dinner_'
// 默认缓存过期时间(24小时)
const CACHE_EXPIRE = 24 * 60 * 60 * 1000

/**
 * 设置缓存
 * @param {string} key 缓存键
 * @param {any} data 缓存数据
 * @param {number} expire 过期时间(毫秒)
 */
function setCache(key, data, expire = CACHE_EXPIRE) {
  const cacheData = {
    data,
    timestamp: Date.now(),
    expire
  }
  try {
    wx.setStorageSync(CACHE_PREFIX + key, cacheData)
  } catch (e) {
    console.error('缓存设置失败', e)
  }
}

/**
 * 获取缓存
 * @param {string} key 缓存键
 * @returns {any} 缓存数据，过期或不存在返回null
 */
function getCache(key) {
  try {
    const cacheData = wx.getStorageSync(CACHE_PREFIX + key)
    if (!cacheData) return null
    
    // 检查是否过期
    if (Date.now() - cacheData.timestamp > cacheData.expire) {
      wx.removeStorageSync(CACHE_PREFIX + key)
      return null
    }
    
    return cacheData.data
  } catch (e) {
    console.error('缓存读取失败', e)
    return null
  }
}

/**
 * 清除缓存
 * @param {string} key 缓存键(不传则清除所有本应用缓存)
 */
function clearCache(key) {
  try {
    if (key) {
      wx.removeStorageSync(CACHE_PREFIX + key)
    } else {
      // 清除所有本应用缓存
      const res = wx.getStorageInfoSync()
      res.keys.forEach(k => {
        if (k.startsWith(CACHE_PREFIX)) {
          wx.removeStorageSync(k)
        }
      })
    }
  } catch (e) {
    console.error('缓存清除失败', e)
  }
}

/**
 * 离线操作队列
 * 用于在网络断开时缓存操作，网络恢复后执行
 */
const offlineQueue = {
  queue: [],
  
  /**
   * 添加离线操作到队列
   * @param {Function} action 操作函数
   */
  add(action) {
    this.queue.push({
      action,
      timestamp: Date.now()
    })
    setCache('offline_queue', this.queue)
  },
  
  /**
   * 执行队列中所有操作
   */
  async flush() {
    const queue = getCache('offline_queue') || []
    for (const item of queue) {
      try {
        await item.action()
      } catch (err) {
        console.error('离线操作执行失败', err)
      }
    }
    this.queue = []
    clearCache('offline_queue')
  }
}

// 监听网络状态变化，网络恢复时执行离线队列
wx.onNetworkStatusChange((res) => {
  if (res.isConnected) {
    offlineQueue.flush()
  }
})

module.exports = {
  setCache,
  getCache,
  clearCache,
  offlineQueue
}
