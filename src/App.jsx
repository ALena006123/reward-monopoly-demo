import { useState } from 'react'
import './App.css'

const board = [
  { name: '签到', type: 'reward', tier: 'basic', reward: '+20' },
  { name: '空投', type: 'reward', tier: 'basic', reward: '券 x1' },
  { name: '宝箱', type: 'chest', tier: 'basic', reward: '随机' },
  { name: '加成', type: 'boost', tier: 'basic', reward: '+30' },
  { name: '青铜池', type: 'reward', tier: 'bronze', reward: '50 积分' },
  { name: '补给', type: 'reward', tier: 'bronze', reward: '80 积分' },
  { name: '白银池', type: 'reward', tier: 'silver', reward: '120 积分' },
  { name: '积分卡', type: 'chest', tier: 'silver', reward: '随机积分' },
  { name: '连签', type: 'reward', tier: 'silver', reward: '180 积分' },
  { name: '黄金池', type: 'reward', tier: 'gold', reward: '300 积分' },
  { name: '高级池', type: 'reward', tier: 'gold', reward: '500 积分' },
  { name: '钻石池', type: 'reward', tier: 'diamond', reward: '高级抽取' },
  { name: '盲盒', type: 'chest', tier: 'diamond', reward: '稀有' },
  { name: '超级券', type: 'reward', tier: 'diamond', reward: '大奖券' },
  { name: '转盘', type: 'chest', tier: 'jackpot', reward: '高阶' },
  { name: '终点大奖', type: 'jackpot', tier: 'jackpot', reward: '大奖抽取' },
]

const tierMeta = {
  start: { label: '入口', color: '#5b677a', score: 0 },
  basic: { label: '基础奖励', color: '#4f9f7b', score: 1 },
  bronze: { label: '青铜奖励', color: '#b7791f', score: 2 },
  silver: { label: '白银奖励', color: '#718096', score: 3 },
  gold: { label: '黄金奖励', color: '#d69e2e', score: 4 },
  diamond: { label: '钻石奖励', color: '#38bdf8', score: 5 },
  jackpot: { label: '大奖池', color: '#8a3ffc', score: 5 },
}

const rewardPools = {
  basic: [
    { reward: '20 积分', weight: 48 },
    { reward: '30 积分', weight: 34 },
    { reward: '抽奖券 x1', weight: 14 },
    { reward: '普通徽章', weight: 4 },
  ],
  bronze: [
    { reward: '50 积分', weight: 42 },
    { reward: '80 积分', weight: 32 },
    { reward: '抽奖券 x2', weight: 18 },
    { reward: '青铜宝箱', weight: 8 },
  ],
  silver: [
    { reward: '120 积分', weight: 42 },
    { reward: '180 积分', weight: 28 },
    { reward: '任务加速卡', weight: 20 },
    { reward: '白银宝箱', weight: 10 },
  ],
  gold: [
    { reward: '300 积分', weight: 46 },
    { reward: '500 积分', weight: 30 },
    { reward: '黄金宝箱', weight: 18 },
    { reward: '稀有头像框', weight: 6 },
  ],
  diamond: [
    { reward: '500 积分', weight: 45 },
    { reward: '高级盲盒', weight: 28 },
    { reward: 'Discord 身份组', weight: 20 },
    { reward: '限定 NFT 白名单', weight: 7 },
  ],
  jackpot: [
    { reward: '800 积分', weight: 50 },
    { reward: '高级盲盒', weight: 28 },
    { reward: 'Discord 身份组', weight: 17 },
    { reward: '限定 NFT 白名单', weight: 5 },
  ],
}

function App() {
  const [dcName, setDcName] = useState('')
  const [boundAccount, setBoundAccount] = useState('')
  const [activeTab, setActiveTab] = useState('board')
  const [points, setPoints] = useState(860)
  const [position, setPosition] = useState(0)
  const [isMoving, setIsMoving] = useState(false)
  const [rewardModal, setRewardModal] = useState(null)
  const [noticeModal, setNoticeModal] = useState(null)
  const [history, setHistory] = useState(['新玩家任务积分已发放，可以开始掷骰。'])

  function addHistory(text) {
    setHistory((oldHistory) => [text, ...oldHistory].slice(0, 6))
  }

  function bindDcAccount() {
    const normalizedName = dcName.trim()
    if (!normalizedName) {
      setNoticeModal({
        title: '请输入 DC 账号',
        text: '这里是 demo，可以输入任意名字，或直接点击模拟绑定。',
      })
      return
    }
    setBoundAccount(normalizedName)
    addHistory(`已绑定 DC 账号：${normalizedName}`)
  }

  function mockBindDcAccount() {
    const mockName = 'Alena#2026'
    setDcName(mockName)
    setBoundAccount(mockName)
    addHistory(`完成 DC 账号绑定：${mockName}`)
  }

  function earnPoints() {
    setPoints((currentPoints) => currentPoints + 500)
    addHistory('模拟完成任务：获得 500 积分。')
  }

  async function rollDice() {
    if (isMoving) return
    if (!boundAccount) {
      setNoticeModal({
        title: '还没绑定 DC',
        text: '请先完成 DC 账号绑定，再消耗积分抽奖。',
      })
      return
    }
    if (points < 200) {
      setNoticeModal({
        title: '积分不够',
        text: '每次抽奖需要 200 积分，可以先模拟完成任务获得积分。',
      })
      return
    }

    const number = Math.floor(Math.random() * 6) + 1
    setIsMoving(true)
    setPoints((currentPoints) => currentPoints - 200)
    addHistory(`消耗 200 积分，掷出 ${number} 点。`)

    const targetPosition = (position + number) % board.length
    for (let step = 1; step <= number; step += 1) {
      const nextPosition = (position + step) % board.length
      await sleep(180)
      setPosition(nextPosition)
    }

    const landedTile = board[targetPosition]
    const reward = drawReward(landedTile.tier)
    const pointsWon = getRewardPoints(reward)
    setPoints((currentPoints) => currentPoints + pointsWon)
    setRewardModal({
      tile: landedTile,
      reward,
      pointsWon,
      finished: landedTile.tier === 'jackpot',
    })
    setIsMoving(false)
    addHistory(`走到 ${landedTile.name}，抽中 ${reward}。`)
  }

  function closeReward() {
    setRewardModal(null)
  }

  function closeNotice() {
    setNoticeModal(null)
  }

  if (!boundAccount) {
    return (
      <main className="app auth-app">
        <section className="auth-card">
          <p className="eyebrow">Discord H5 Reward Game</p>
          <h1>绑定 Discord 账号</h1>
          <p className="auth-copy">进入抽奖机前需要完成 DC 账号绑定，用于识别玩家积分和奖励领取身份。</p>

          <label htmlFor="dc-name">Discord 账号</label>
          <div className="bind-row">
            <input
              id="dc-name"
              onChange={(event) => setDcName(event.target.value)}
              placeholder="例如 Alena#1234"
              value={dcName}
            />
            <button type="button" onClick={bindDcAccount}>
              绑定
            </button>
          </div>

          <button type="button" className="discord-button" onClick={mockBindDcAccount}>
            模拟 Discord 授权绑定
          </button>
        </section>

        {noticeModal && <NoticeModal notice={noticeModal} onClose={closeNotice} />}
      </main>
    )
  }

  return (
    <main className="app">
      <header className="topbar">
        <div>
          <p className="eyebrow">Reward Monopoly Demo</p>
          <h1>DC 积分抽奖机</h1>
        </div>
        <div className="metrics">
          <Metric label="玩家" value={boundAccount} />
          <Metric label="积分" value={points} />
          <Metric label="单次消耗" value="200" />
        </div>
      </header>

      <section className="content-shell">
        {activeTab === 'board' && (
          <section className="machine-area">
            <section className="game-board">
              {board.map((tile, index) => (
                <Tile
                  active={index === position}
                  index={index}
                  key={`${tile.name}-${index}`}
                  tile={tile}
                />
              ))}

              <aside className="action-panel">
                <button type="button" className="draw-block" onClick={rollDice} disabled={isMoving}>
                  <span>抽奖</span>
                  <strong>消耗 200 积分</strong>
                </button>
              </aside>
            </section>
          </section>
        )}

        {activeTab === 'rewards' && (
          <section className="tab-panel rewards-view">
            <h2>奖励层级</h2>
            <p className="panel-note">棋盘是一圈完整路径。用户靠任务积累积分，再用积分掷骰进入不同奖励池。</p>
            <div className="tiers">
              {Object.entries(tierMeta)
                .filter(([tier]) => tier !== 'start')
                .map(([tier, meta]) => (
                  <div className="tier-row" key={tier}>
                    <i style={{ background: meta.color }} />
                    <span>{meta.label}</span>
                  </div>
                ))}
            </div>
            <h2>抽奖记录</h2>
            {history.map((item, index) => (
              <p className="history-item" key={`${item}-${index}`}>{item}</p>
            ))}
          </section>
        )}

        {activeTab === 'tasks' && (
          <section className="tab-panel tasks-view">
            <h2>积分来源</h2>
            <div className="mission-summary">
              <strong>{points}</strong>
              <span>/ 1,000 PTS</span>
              <i />
            </div>
            <div className="task-list">
              <button type="button" onClick={earnPoints}>
                <span>每日签到</span>
                <strong>+500</strong>
              </button>
              <button type="button" onClick={earnPoints}>
                <span>Discord 发言任务</span>
                <strong>+500</strong>
              </button>
              <button type="button" onClick={earnPoints}>
                <span>邀请好友试玩</span>
                <strong>+500</strong>
              </button>
            </div>
          </section>
        )}

        {activeTab === 'social' && (
          <section className="tab-panel social-view">
            <h2>个人信息</h2>
            <div className="profile-card">
              <span>Discord</span>
              <strong>{boundAccount}</strong>
              <small>已绑定</small>
            </div>
            <div className="profile-grid">
              <Metric label="当前积分" value={points} />
              <Metric label="抽奖消耗" value="200" />
              <Metric label="所在格子" value={board[position].name} />
            </div>
          </section>
        )}
      </section>

      <nav className="bottom-nav" aria-label="主导航">
        <NavButton active={activeTab === 'board'} label="Board" onClick={() => setActiveTab('board')} />
        <NavButton active={activeTab === 'rewards'} label="Rewards" onClick={() => setActiveTab('rewards')} />
        <NavButton active={activeTab === 'tasks'} label="Tasks" onClick={() => setActiveTab('tasks')} />
        <NavButton active={activeTab === 'social'} label="Social" onClick={() => setActiveTab('social')} />
      </nav>

      {rewardModal && <RewardModal reward={rewardModal} onClose={closeReward} />}
      {noticeModal && <NoticeModal notice={noticeModal} onClose={closeNotice} />}
    </main>
  )
}

function NavButton({ active, label, onClick }) {
  return (
    <button type="button" className={active ? 'nav-button active' : 'nav-button'} onClick={onClick}>
      <i />
      <span>{label}</span>
    </button>
  )
}

function Metric({ label, value }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function Tile({ active, index, tile }) {
  const meta = tierMeta[tile.tier]
  return (
    <article
      className={active ? `tile active ${tile.type}` : `tile ${tile.type}`}
      style={{ ...getBoardPosition(index), '--tier-color': meta.color }}
    >
      <span>{tile.name}</span>
      <strong>{tile.reward || tile.note}</strong>
      {active && <b>玩家</b>}
    </article>
  )
}

function RewardModal({ onClose, reward }) {
  return (
    <div className="modal-backdrop">
      <section className="reward-modal">
        <p>{tierMeta[reward.tile.tier].label}</p>
        <h2>{reward.reward}</h2>
        <span>{reward.tile.name}</span>
        {reward.pointsWon > 0 && <strong>积分 +{reward.pointsWon}</strong>}
        {reward.finished && <em>已到达终点大奖池</em>}
        <button type="button" onClick={onClose}>
          收下奖励
        </button>
      </section>
    </div>
  )
}

function NoticeModal({ notice, onClose }) {
  return (
    <div className="modal-backdrop">
      <section className="reward-modal notice-modal">
        <p>操作提示</p>
        <h2>{notice.title}</h2>
        <span>{notice.text}</span>
        <button type="button" onClick={onClose}>
          我知道了
        </button>
      </section>
    </div>
  )
}

function drawReward(tier) {
  const pool = rewardPools[tier] || rewardPools.basic
  const totalWeight = pool.reduce((sum, item) => sum + item.weight, 0)
  let random = Math.random() * totalWeight

  for (const item of pool) {
    random -= item.weight
    if (random <= 0) return item.reward
  }

  return pool[0].reward
}

function getRewardPoints(reward) {
  const match = reward.match(/(\d+)(?:\s*积分)?/)
  return match ? Number(match[1]) : 0
}

function sleep(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

function getBoardPosition(index) {
  const positions = [
    { gridColumn: 1, gridRow: 1 },
    { gridColumn: 2, gridRow: 1 },
    { gridColumn: 3, gridRow: 1 },
    { gridColumn: 4, gridRow: 1 },
    { gridColumn: 5, gridRow: 1 },
    { gridColumn: 5, gridRow: 2 },
    { gridColumn: 5, gridRow: 3 },
    { gridColumn: 5, gridRow: 4 },
    { gridColumn: 5, gridRow: 5 },
    { gridColumn: 4, gridRow: 5 },
    { gridColumn: 3, gridRow: 5 },
    { gridColumn: 2, gridRow: 5 },
    { gridColumn: 1, gridRow: 5 },
    { gridColumn: 1, gridRow: 4 },
    { gridColumn: 1, gridRow: 3 },
    { gridColumn: 1, gridRow: 2 },
  ]

  return positions[index]
}

export default App
