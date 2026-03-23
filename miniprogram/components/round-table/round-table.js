/**
 * 圆形餐桌组件
 * 以圆形布局展示餐桌座位，支持选座和结果展示
 */

Component({
  /**
   * 组件属性
   */
  properties: {
    /** @type {Array} 成员列表 */
    members: {
      type: Array,
      value: []
    },
    
    /** @type {number} 座位数量 */
    seatCount: {
      type: Number,
      value: 6
    },
    
    /** @type {boolean} 是否显示结算结果 */
    showResult: {
      type: Boolean,
      value: false
    },
    
    /** @type {Array} 结算结果列表 */
    settlements: {
      type: Array,
      value: []
    },
    
    /** @type {number} 当前选中的座位号 */
    selectedSeat: {
      type: Number,
      value: null
    },
    
    /** @type {number} 我的座位号 */
    mySeat: {
      type: Number,
      value: null
    },
    
    /** @type {string} 当前用户ID */
    currentUserId: {
      type: String,
      value: null
    }
  },

  /**
   * 组件数据
   */
  data: {
    seats: [],              // 座位列表
    containerStyle: ''      // 容器样式
  },

  /**
   * 数据监听器
   * 当相关属性变化时重新计算座位布局
   */
  observers: {
    'members, seatCount, showResult, settlements, selectedSeat, mySeat, currentUserId': function(members, seatCount, showResult, settlements, selectedSeat, mySeat, currentUserId) {
      this.calculateSeats(members, seatCount, showResult, settlements, selectedSeat, mySeat, currentUserId)
    }
  },

  /**
   * 组件方法
   */
  methods: {
    /**
     * 计算座位位置和状态
     * @param {Array} members 成员列表
     * @param {number} seatCount 座位数量
     * @param {boolean} showResult 是否显示结果
     * @param {Array} settlements 结算列表
     * @param {number} selectedSeat 选中的座位
     * @param {number} mySeat 我的座位
     * @param {string} currentUserId 当前用户ID
     */
    calculateSeats(members, seatCount, showResult, settlements, selectedSeat, mySeat, currentUserId) {
      // 确保座位数量足够
      const actualSeatCount = Math.max(seatCount, members.length + 2)
      const seats = []
      
      // 计算圆形布局参数
      const baseRadius = 120
      // 座位多时扩大半径
      const radius = actualSeatCount > 8 ? baseRadius + (actualSeatCount - 8) * 10 : baseRadius
      const centerX = 150 + (actualSeatCount > 8 ? (actualSeatCount - 8) * 5 : 0)
      const centerY = 150 + (actualSeatCount > 8 ? (actualSeatCount - 8) * 5 : 0)

      // 计算每个座位的位置
      for (let i = 0; i < actualSeatCount; i++) {
        const seatNumber = i + 1
        // 计算角度(从顶部开始，顺时针)
        const angle = (i * 360 / actualSeatCount - 90) * Math.PI / 180
        const x = centerX + radius * Math.cos(angle)
        const y = centerY + radius * Math.sin(angle)

        // 查找该座位的成员和结算信息
        const member = members.find(m => m.seatNumber === seatNumber)
        const settlement = settlements.find(s => s.seatNumber === seatNumber)

        seats.push({
          seatNumber,
          style: `left: ${x}px; top: ${y}px;`,
          userInfo: member?.userInfo || null,
          selected: selectedSeat === seatNumber,
          isMySeat: mySeat === seatNumber,
          isOccupied: !!member,
          direction: showResult ? settlement?.direction : null,
          adjustmentAmount: showResult ? Math.abs(settlement?.adjustmentAmount || 0).toFixed(2) : 0
        })
      }

      // 更新数据
      this.setData({ 
        seats,
        containerStyle: `width: ${centerX * 2}px; height: ${centerY * 2}px;`
      })
    },

    /**
     * 座位点击事件
     * @param {Object} e 事件对象
     */
    onSeatTap(e) {
      const seat = e.currentTarget.dataset.seat
      // 只有空座位才能选择
      if (!seat.isOccupied) {
        this.triggerEvent('select', { seatNumber: seat.seatNumber })
      }
    }
  }
})
