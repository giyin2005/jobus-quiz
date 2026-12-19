// Each completed challenge holds a single two-point credit. Spending it replaces
// "earned" with the tool ID in one write. There is no separate balance to drift.
export function createProgress(storage) {
  const prefix = 'jobus.office-match.v02.'
  const challenges = ['urgent', 'v9']
  const tools = ['ppt', 'tea']
  let memory = {}
  if (storage === undefined) {
    try { storage = globalThis.localStorage } catch { storage = null }
  }

  function get() {
    // A second tab may have finished a round or redeemed a tool since our last read.
    if (storage) {
      try {
        const fresh = {}
        for (const id of [...challenges, 'trial']) fresh[id] = storage.getItem(prefix + id)
        memory = fresh
      } catch {
        storage = null
      }
    }
    const won = []
    const owned = []
    for (const id of challenges) {
      const credit = memory[id]
      if (credit === 'earned') won.push(id)
      else if (tools.includes(credit) && !owned.includes(credit)) {
        won.push(id)
        owned.push(credit)
      }
    }
    return {
      points: 2 * (won.length - owned.length),
      won,
      owned,
      trialUsed: memory.trial === 'used',
      persistent: !!storage
    }
  }

  function write(id, value) {
    memory[id] = value
    if (storage) {
      try { storage.setItem(prefix + id, value) } catch { storage = null }
    }
  }

  return {
    get,
    win(challenge) {
      if (!challenges.includes(challenge) || get().won.includes(challenge)) return 0
      write(challenge, 'earned')
      return 2
    },
    buy(tool) {
      const {points, owned, won} = get()
      if (!tools.includes(tool) || owned.includes(tool) || points < 2) return false
      const credit = won.find(id => memory[id] === 'earned')
      if (!credit) return false
      write(credit, tool)
      return true
    },
    useTrial() {
      const {trialUsed, owned} = get()
      if (trialUsed || owned.includes('ppt')) return false
      write('trial', 'used')
      return true
    }
  }
}
