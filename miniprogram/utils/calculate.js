/**
 * 金额计算工具
 * 实现聚餐费用分摊算法
 */

/**
 * 计算结算结果
 * @param {Array} members 成员列表
 * @param {number} totalAmount 总金额
 * @param {number} discountRate 调节百分比
 * @returns {Array} 结算结果列表
 */
function calculateSettlements(members, totalAmount, discountRate) {
  const totalPeople = members.length
  const avgAmount = totalAmount / totalPeople

  // 分离投金币和不投金币的成员
  const membersWithCoins = members.filter(m => m.coins > 0)
  const membersWithoutCoins = members.filter(m => m.coins === 0)

  const settlements = []

  // 处理投0金币的成员 - 只付人均金额
  for (const member of membersWithoutCoins) {
    settlements.push({
      userId: member.userId,
      nickName: member.nickName,
      avatarUrl: member.avatarUrl,
      baseAmount: avgAmount,
      adjustmentAmount: 0,
      finalAmount: roundToTwo(avgAmount),
      direction: 'none',
      coins: 0,
      isPaid: false,
      paidAt: null
    })
  }

  // 计算剩余金额
  const remainingAmount = totalAmount - avgAmount * membersWithoutCoins.length
  const remainingPeople = membersWithCoins.length

  // 如果没有投金币的人，直接返回
  if (remainingPeople === 0) {
    return balanceSettlements(settlements, totalAmount)
  }

  // 计算剩余人的基础金额
  const remainingAvg = remainingAmount / remainingPeople
  // 金币部分总额
  const coinPartAmount = remainingAmount * (discountRate / 100)
  // 增加总额 = 减免总额
  const increaseTotal = coinPartAmount / 2
  const decreaseTotal = coinPartAmount / 2

  // 随机分配增减方向
  const directions = []
  const halfCount = Math.floor(remainingPeople / 2)
  for (let i = 0; i < halfCount; i++) {
    directions.push('decrease')
  }
  for (let i = halfCount; i < remainingPeople; i++) {
    directions.push('increase')
  }
  shuffleArray(directions)

  // 分组
  const decreaseMembers = []
  const increaseMembers = []

  membersWithCoins.forEach((member, index) => {
    if (directions[index] === 'decrease') {
      decreaseMembers.push(member)
    } else {
      increaseMembers.push(member)
    }
  })

  // 计算减免方金额
  const decreaseCoins = decreaseMembers.reduce((sum, m) => sum + m.coins, 0)
  if (decreaseCoins > 0) {
    // 按金币加权分配
    const coinValue = decreaseTotal / decreaseCoins
    for (const member of decreaseMembers) {
      const adjustment = coinValue * member.coins
      settlements.push({
        userId: member.userId,
        nickName: member.nickName,
        avatarUrl: member.avatarUrl,
        baseAmount: remainingAvg,
        adjustmentAmount: -adjustment,
        finalAmount: Math.max(0, roundToTwo(remainingAvg - adjustment)),
        direction: 'decrease',
        coins: member.coins,
        isPaid: false,
        paidAt: null
      })
    }
  } else if (decreaseMembers.length > 0) {
    // 平均分配
    const avgDecrease = decreaseTotal / decreaseMembers.length
    for (const member of decreaseMembers) {
      settlements.push({
        userId: member.userId,
        nickName: member.nickName,
        avatarUrl: member.avatarUrl,
        baseAmount: remainingAvg,
        adjustmentAmount: -avgDecrease,
        finalAmount: Math.max(0, roundToTwo(remainingAvg - avgDecrease)),
        direction: 'decrease',
        coins: member.coins,
        isPaid: false,
        paidAt: null
      })
    }
  }

  // 计算增加方金额
  const increaseCoins = increaseMembers.reduce((sum, m) => sum + m.coins, 0)
  if (increaseCoins > 0) {
    // 按金币加权分配
    const coinValue = increaseTotal / increaseCoins
    for (const member of increaseMembers) {
      const adjustment = coinValue * member.coins
      settlements.push({
        userId: member.userId,
        nickName: member.nickName,
        avatarUrl: member.avatarUrl,
        baseAmount: remainingAvg,
        adjustmentAmount: adjustment,
        finalAmount: roundToTwo(remainingAvg + adjustment),
        direction: 'increase',
        coins: member.coins,
        isPaid: false,
        paidAt: null
      })
    }
  } else if (increaseMembers.length > 0) {
    // 平均分配
    const avgIncrease = increaseTotal / increaseMembers.length
    for (const member of increaseMembers) {
      settlements.push({
        userId: member.userId,
        nickName: member.nickName,
        avatarUrl: member.avatarUrl,
        baseAmount: remainingAvg,
        adjustmentAmount: avgIncrease,
        finalAmount: roundToTwo(remainingAvg + avgIncrease),
        direction: 'increase',
        coins: member.coins,
        isPaid: false,
        paidAt: null
      })
    }
  }

  // 平衡金额确保总额正确
  return balanceSettlements(settlements, totalAmount)
}

/**
 * 平衡结算金额
 * 确保所有金额加起来等于总金额
 * @param {Array} settlements 结算列表
 * @param {number} totalAmount 总金额
 * @returns {Array} 平衡后的结算列表
 */
function balanceSettlements(settlements, totalAmount) {
  const total = settlements.reduce((sum, s) => sum + s.finalAmount, 0)
  const diff = roundToTwo(totalAmount - total)
  // 将差额加到第一个人身上
  if (diff !== 0 && settlements.length > 0) {
    settlements[0].finalAmount = roundToTwo(settlements[0].finalAmount + diff)
  }
  return settlements
}

/**
 * 四舍五入到两位小数
 * @param {number} num 数字
 * @returns {number} 保留两位小数的数字
 */
function roundToTwo(num) {
  return Math.round(num * 100) / 100
}

/**
 * 数组随机打乱(Fisher-Yates算法)
 * @param {Array} array 数组
 */
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]]
  }
}

/**
 * 生成6位房间号
 * @returns {string} 房间号
 */
function generateRoomCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

/**
 * 格式化金额显示
 * @param {number} amount 金额
 * @returns {string} 格式化后的金额字符串
 */
function formatAmount(amount) {
  return amount.toFixed(2)
}

module.exports = {
  calculateSettlements,
  generateRoomCode,
  roundToTwo,
  formatAmount
}
