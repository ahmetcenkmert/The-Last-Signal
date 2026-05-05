import kaboom from "./libs/kaboom.mjs"

const hud = document.getElementById("hud")
const overlay = document.getElementById("overlay")
const overlayIcon = document.getElementById("overlayIcon")
const overlayTitle = document.getElementById("overlayTitle")
const overlayText = document.getElementById("overlayText")
const overlayProgress = document.getElementById("overlayProgress")
const overlayProgressFill = document.getElementById("overlayProgressFill")
const overlayActions = document.getElementById("overlayActions")
const reviveBtn = document.getElementById("reviveBtn")
const tripleBtn = document.getElementById("tripleBtn")
const restartBtn = document.getElementById("restartBtn")
const homeBtn = document.getElementById("homeBtn")
const scoreValue = document.getElementById("scoreValue")
const gameCanvas = document.getElementById("gameCanvas")
const scoreWrap = hud ? hud.querySelector(".score-wrap") : null
const storyLogLayer = document.getElementById("storyLogLayer")
const storyLogVideo = document.getElementById("storyLogVideo")
const storyLogCaption = document.getElementById("storyLogCaption")

const showOverlay = (
  title,
  message,
  allowRestart = false,
  iconSrc = "",
  allowHome = false,
  extras = {}
) => {
  const allowRevive = extras.allowRevive === true
  const allowTriple = extras.allowTriple === true
  const reviveLabel = extras.reviveLabel
  const tripleLabel = extras.tripleLabel

  overlayTitle.textContent = title
  overlayText.textContent = message
  if (overlayTitle) {
    overlayTitle.classList.remove("hidden")
  }
  if (overlayText) {
    overlayText.classList.remove("hidden")
  }
  if (reviveBtn) {
    if (typeof reviveLabel === "string" && reviveLabel.length > 0) {
      reviveBtn.textContent = reviveLabel
    }
    reviveBtn.disabled = false
    reviveBtn.classList.toggle("hidden", !allowRevive)
  }
  if (tripleBtn) {
    if (typeof tripleLabel === "string" && tripleLabel.length > 0) {
      tripleBtn.textContent = tripleLabel
    }
    tripleBtn.disabled = false
    tripleBtn.classList.toggle("hidden", !allowTriple)
  }
  restartBtn.disabled = false
  restartBtn.classList.toggle("hidden", !allowRestart)
  if (homeBtn) {
    homeBtn.disabled = false
    homeBtn.classList.toggle("hidden", !allowHome)
  }
  if (overlayActions) {
    overlayActions.classList.toggle(
      "hidden",
      !allowRestart && !allowHome && !allowRevive && !allowTriple
    )
  }

  if (overlayIcon) {
    if (iconSrc) {
      overlayIcon.setAttribute("src", iconSrc)
      overlayIcon.classList.remove("hidden")
    } else {
      overlayIcon.classList.add("hidden")
      overlayIcon.removeAttribute("src")
    }
  }

  if (overlayProgress) {
    overlayProgress.classList.add("hidden")
  }
  if (overlay) {
    overlay.classList.remove("overlay-loading")
  }
  if (overlayProgressFill) {
    overlayProgressFill.style.width = "0%"
  }

  overlay.classList.remove("hidden")
}

const hideOverlay = () => {
  overlay.classList.add("hidden")
}

const setOverlayProgress = (ratio) => {
  if (!overlayProgressFill) {
    return
  }

  const pct = clamp(ratio, 0, 1) * 100
  overlayProgressFill.style.width = `${pct.toFixed(1)}%`
}

const showOverlayProgress = () => {
  if (overlayTitle) {
    overlayTitle.classList.add("hidden")
  }
  if (overlayText) {
    overlayText.classList.add("hidden")
  }
  if (overlayProgress) {
    overlayProgress.classList.remove("hidden")
  }
  if (overlay) {
    overlay.classList.add("overlay-loading")
  }
}

const hideOverlayProgress = () => {
  if (overlayTitle) {
    overlayTitle.classList.remove("hidden")
  }
  if (overlayText) {
    overlayText.classList.remove("hidden")
  }
  if (overlayProgress) {
    overlayProgress.classList.add("hidden")
  }
  if (overlay) {
    overlay.classList.remove("overlay-loading")
  }
}

let storyLogPlayToken = 0

const hideStoryLog = () => {
  if (storyLogLayer) {
    storyLogLayer.classList.add("hidden")
    storyLogLayer.setAttribute("aria-hidden", "true")
  }
  if (storyLogVideo) {
    try {
      storyLogVideo.pause()
    } catch {
      // Ignore pause errors.
    }
    storyLogVideo.removeAttribute("src")
    try {
      storyLogVideo.load()
    } catch {
      // Ignore load errors.
    }
  }
  if (storyLogCaption) {
    storyLogCaption.textContent = ""
  }
}

const playStoryLog = async (src, caption = "") => {
  if (!src || !storyLogLayer || !storyLogVideo) {
    return false
  }

  const token = ++storyLogPlayToken
  const resolvedSrc = encodeURI(src)

  return await new Promise((resolve) => {
    let settled = false
    const onEnded = () => settle(true)
    const onError = () => settle(false)
    const onTapToResume = () => {
      void storyLogVideo.play().catch(() => {})
    }
    const cleanup = () => {
      storyLogVideo.removeEventListener("ended", onEnded)
      storyLogVideo.removeEventListener("error", onError)
      storyLogLayer.removeEventListener("click", onTapToResume)
      storyLogLayer.removeEventListener("touchstart", onTapToResume)
    }
    const settle = (ok) => {
      if (settled) {
        return
      }
      settled = true
      cleanup()
      if (token === storyLogPlayToken) {
        hideStoryLog()
      }
      resolve(ok)
    }

    if (storyLogCaption) {
      storyLogCaption.textContent = caption
    }

    storyLogLayer.classList.remove("hidden")
    storyLogLayer.setAttribute("aria-hidden", "false")
    storyLogVideo.loop = false
    storyLogVideo.controls = false
    storyLogVideo.currentTime = 0
    storyLogVideo.src = resolvedSrc
    storyLogVideo.addEventListener("ended", onEnded)
    storyLogVideo.addEventListener("error", onError)
    storyLogLayer.addEventListener("click", onTapToResume)
    storyLogLayer.addEventListener("touchstart", onTapToResume)
    storyLogVideo.load()
    void storyLogVideo.play().catch(() => {})
  })
}

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
const rand = (min, max) => Math.random() * (max - min) + min
const randInt = (min, max) => Math.floor(rand(min, max + 1))
const readCssInsetPx = (cssVarName) => {
  if (typeof window === "undefined" || typeof getComputedStyle !== "function") {
    return 0
  }

  const raw = getComputedStyle(document.documentElement).getPropertyValue(cssVarName)
  const value = Number.parseFloat(raw)
  return Number.isFinite(value) ? Math.max(0, value) : 0
}

const AD_CONFIG = Object.freeze({
  testing: true,
  interstitialId: "ca-app-pub-3940256099942544/1033173712",
  rewardedId: "ca-app-pub-3940256099942544/5224354917"
})

const getCapacitorBridge = () =>
  typeof window !== "undefined" && window.Capacitor && typeof window.Capacitor === "object"
    ? window.Capacitor
    : null

const isNativeCapacitorRuntime = () => {
  const cap = getCapacitorBridge()
  if (!cap || typeof cap.getPlatform !== "function") {
    return false
  }

  try {
    return cap.getPlatform() !== "web"
  } catch {
    return false
  }
}

const getAdProvider = () => {
  const cap = getCapacitorBridge()
  const capAdMob = cap?.Plugins?.AdMob ?? cap?.Plugins?.Admob ?? null
  if (capAdMob && typeof capAdMob === "object") {
    return {
      kind: "capacitor-admob",
      api: capAdMob
    }
  }

  const admobPlus = typeof window !== "undefined" ? window.admob : null
  if (admobPlus && typeof admobPlus === "object") {
    return {
      kind: "admob-plus",
      api: admobPlus
    }
  }

  return null
}

const callFirstMethod = async (target, methodNames, ...args) => {
  for (const methodName of methodNames) {
    if (target && typeof target[methodName] === "function") {
      return await target[methodName](...args)
    }
  }
  return undefined
}

let adInitPromise = null

const ensureAdsInitialized = async () => {
  if (adInitPromise) {
    return adInitPromise
  }

  adInitPromise = (async () => {
    if (!isNativeCapacitorRuntime()) {
      return false
    }

    const provider = getAdProvider()
    if (!provider) {
      return false
    }

    if (provider.kind === "capacitor-admob") {
      await callFirstMethod(provider.api, ["initialize"], {
        initializeForTesting: AD_CONFIG.testing,
        requestTrackingAuthorization: false
      })
      return true
    }

    if (provider.kind === "admob-plus") {
      if (provider.api && typeof provider.api.start === "function") {
        await provider.api.start()
      }
      return true
    }

    return false
  })().catch(() => false)

  return adInitPromise
}

const showInterstitialAd = async () => {
  if (!(await ensureAdsInitialized())) {
    return false
  }

  const provider = getAdProvider()
  if (!provider) {
    return false
  }

  try {
    if (provider.kind === "capacitor-admob") {
      const api = provider.api
      await callFirstMethod(api, ["prepareInterstitial", "prepareInterstitialAd"], {
        adId: AD_CONFIG.interstitialId,
        isTesting: AD_CONFIG.testing
      })
      const shown = await callFirstMethod(api, ["showInterstitial", "showInterstitialAd"])
      return shown !== false
    }

    if (provider.kind === "admob-plus") {
      if (!provider.api.interstitial) {
        return false
      }
      if (typeof provider.api.interstitial.load === "function") {
        await provider.api.interstitial.load({ id: AD_CONFIG.interstitialId })
      }
      if (typeof provider.api.interstitial.show === "function") {
        const result = await provider.api.interstitial.show()
        return result !== false
      }
    }
  } catch {
    return false
  }

  return false
}

const showRewardedAd = async () => {
  if (!(await ensureAdsInitialized())) {
    return false
  }

  const provider = getAdProvider()
  if (!provider) {
    return false
  }

  try {
    if (provider.kind === "capacitor-admob") {
      const api = provider.api
      await callFirstMethod(
        api,
        [
          "prepareRewardVideoAd",
          "prepareRewardedVideoAd",
          "prepareRewardedAd",
          "prepareRewardAd"
        ],
        {
          adId: AD_CONFIG.rewardedId,
          isTesting: AD_CONFIG.testing
        }
      )
      const result = await callFirstMethod(
        api,
        ["showRewardVideoAd", "showRewardedVideoAd", "showRewardedAd", "showRewardAd"]
      )
      if (result && typeof result === "object") {
        if (typeof result.rewarded === "boolean") {
          return result.rewarded
        }
        if (typeof result.hasReward === "boolean") {
          return result.hasReward
        }
      }
      return result !== false
    }

    if (provider.kind === "admob-plus") {
      if (!provider.api.rewarded) {
        return false
      }
      if (typeof provider.api.rewarded.load === "function") {
        await provider.api.rewarded.load({ id: AD_CONFIG.rewardedId })
      }
      if (typeof provider.api.rewarded.show === "function") {
        const result = await provider.api.rewarded.show()
        if (result && typeof result === "object") {
          if (typeof result.rewarded === "boolean") {
            return result.rewarded
          }
          if (typeof result.reward === "boolean") {
            return result.reward
          }
        }
        return result !== false
      }
    }
  } catch {
    return false
  }

  return false
}

const BASE_GAME_WIDTH = 540
const BASE_GAME_HEIGHT = 960
const IS_MOBILE_FULLSCREEN =
  window.matchMedia("(pointer: coarse)").matches ||
  /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
const IS_LOW_END_MOBILE_RUNTIME = IS_MOBILE_FULLSCREEN || isNativeCapacitorRuntime()
const GAME_WIDTH = IS_MOBILE_FULLSCREEN
  ? Math.max(1, Math.floor(window.innerWidth || BASE_GAME_WIDTH))
  : BASE_GAME_WIDTH
const GAME_HEIGHT = IS_MOBILE_FULLSCREEN
  ? Math.max(1, Math.floor(window.innerHeight || BASE_GAME_HEIGHT))
  : BASE_GAME_HEIGHT
const ENEMY1_CHANCE = 0.18
const ENEMYX_CHANCE = 0.12
const INTERSTITIAL_FIRST_DEATH_DELAY_SECONDS = 300
const ENDLESS_COIN_TIME_STEP_SECONDS = 45
const ENDLESS_COIN_GROWTH_PER_STEP = 0.12
const ENDLESS_COIN_MAX_MULTIPLIER = 3.5
const ENEMY0_BASE_SPAWN_CHANCE = 0.012
const ENEMY0_MAX_SPAWN_CHANCE = 0.048
const ENEMY0_FLOW_STOP_SECONDS = 2
const PLATINUM_CHIP_DROP_CHANCE = 0.35
const PLATINUM_CHIP_COST = 10
const PLATINUM_CHIP_POWER_DURATION = 10
const UPGRADE_PICKUPS_PER_TERMINAL = 3
const STORY_DAILY_ENEMYX_TARGET = 25
const STORY_FIRST_COMPLETE_REWARD_COINS = 500000
const ENDLESS_UPGRADE_BASE_COST = 220
const ENDLESS_UPGRADE_COST_GROWTH = 1.2
const ENDLESS_BOOST_BASE_MULTIPLIER = 2
const ENDLESS_UPGRADE_STEP = 0.25
const ENDLESS_BOOST_STEP = ENDLESS_UPGRADE_STEP
const ENDLESS_BOOST_COST_MULTIPLIER = 2
const ENDLESS_PRESSURE_DELAY_SECONDS = 30
const ENDLESS_PRESSURE_EARLY_SECONDS = 270
const ENDLESS_PRESSURE_EARLY_GAIN = 1.6
const ENDLESS_PRESSURE_LATE_GAIN_PER_MINUTE = 0.16
const ENDLESS_PRESSURE_MAX = 5.2
const ENDLESS_FATIGUE_DELAY_SECONDS = 105
const ENDLESS_FATIGUE_EARLY_SECONDS = 540
const ENDLESS_FATIGUE_SECONDS_PER_POINT = 240
const ENDLESS_FATIGUE_LATE_SECONDS_PER_POINT = 480
const ENDLESS_FATIGUE_MAX = 3.4
const ENDLESS_HP_FATIGUE_SCALE = 0.82
const ENDLESS_ARMOR_BASE = 0.04
const ENDLESS_ARMOR_PER_FATIGUE = 0.11
const ENDLESS_ARMOR_MAX = 0.42
const ENDLESS_PRESSURE_SPEED_SCALE = 0.5
const ENDLESS_ACTIVE_POWER_PRESSURE_SCALE = 0.07
const ENDLESS_ACTIVE_POWER_PRESSURE_MAX = 1.2
const ENDLESS_ACTIVE_POWER_SPAWN_SCALE = 0.62
const ENDLESS_ACTIVE_POWER_SPAWN_MAX = 8
const ENDLESS_ACTIVE_POWER_HP_SCALE = 0.075
const ENDLESS_ACTIVE_POWER_HP_MAX = 1.05
const STORY_AUTO_AIM_UNLOCK_DAY = 6
const STORY_BEGINNING_LOG_PATH = "story/beginning/beginning.mp4"
const STORY_NEUTRAL_1_LOG_PATH = "story/chapter neutral 1/cn1.mp4"
const STORY_NEUTRAL_ALL_LOG_PATH = "story/chapter neutral all/cnall.mp4"
const STORY_FINAL_BAD_LOG_PATH = "story/day 10/final bad/fb.mp4"
const STORY_FINAL_GOOD_LOG_PATH = "story/day 10/final good/fg.mp4"
const STORY_FINAL_PLUS_NEUTRAL_LOG_PATH = "story/day 10/final+neutral/fn+.mp4"
const STORY_FINAL_MINUS_NEUTRAL_LOG_PATH = "story/day 10/final-neutral/fn-.mp4"
const getStoryDayGoodLogPath = (day) => `story/day ${day}/chapter good/d${day}+.mp4`
const getStoryDayBadLogPath = (day) => `story/day ${day}/chapter bad/d${day}-.mp4`
const AUTO_TURRET_MIN_COOLDOWN = IS_LOW_END_MOBILE_RUNTIME ? 0.16 : 0.08
const AUTO_TURRET_BEAM_FX_BUDGET = IS_LOW_END_MOBILE_RUNTIME ? 6 : Number.POSITIVE_INFINITY
const ENDLESS_ABILITY_GROWTH = Object.freeze({
  spread: ENDLESS_UPGRADE_STEP,
  shield: ENDLESS_UPGRADE_STEP,
  auto: ENDLESS_UPGRADE_STEP,
  saber: ENDLESS_UPGRADE_STEP,
  dronegun: ENDLESS_UPGRADE_STEP
})
const ENDLESS_UPGRADE_IDS = ["spread", "boost", "shield", "auto", "saber", "dronegun"]
const SCORE_POWERUP_STEP = 250
const ASSET_REV = "assets-20260223-8"
const ENEMY_ASSET_REV = ASSET_REV

const NATIVE = {
  menuInfinite: { w: 730, h: 333 },
  menuStory: { w: 782, h: 311 },
  menuSettings: { w: 746, h: 356 },
  menuUpgrade: { w: 765, h: 350 },
  menuInfiniteEn: { w: 975, h: 272 },
  menuStoryEn: { w: 975, h: 262 },
  menuSettingsEn: { w: 975, h: 249 },
  menuUpgradeEn: { w: 975, h: 238 },
  menuIcon: { w: 772, h: 343 },
  instruction: { w: 1064, h: 909 },
  cancel: { w: 1344, h: 507 },
  pauseIcon: { w: 808, h: 503 },
  playIcon: { w: 964, h: 599 },
  settingsIngameIcon: { w: 825, h: 586 },
  homeIcon: { w: 761, h: 431 },
  terminal: { w: 1536, h: 1024 },
  up2x: { w: 1536, h: 1024 },
  up3x: { w: 1536, h: 1023 },
  up5x: { w: 1536, h: 1023 },
  upDouble: { w: 1152, h: 467 },
  upTriple: { w: 612, h: 408 },
  upQuintuple: { w: 1280, h: 853 },
  up3s: { w: 1024, h: 1024 },
  up5s: { w: 1024, h: 1024 },
  up5sPlus: { w: 1536, h: 1024 },
  upLaserTurret: { w: 1024, h: 1024 },
  upAutoTurret: { w: 1024, h: 1024 },
  upSaber1: { w: 1536, h: 1024 },
  upSaber2: { w: 1536, h: 1024 },
  upSaber3: { w: 946, h: 741 },
  upDroneGun1: { w: 1536, h: 1024 },
  upDroneGun2: { w: 1280, h: 853 },
  upDroneGun3: { w: 1536, h: 1024 },
  upStat: { w: 1024, h: 1024 },
  coinUi: { w: 958, h: 623 },
  tower: { w: 1024, h: 1024 },
  gun: { w: 1193, h: 1024 },
  bullet: { w: 1024, h: 1024 },
  drone: { w: 1536, h: 1024 },
  lightsaber: { w: 1360, h: 459 },
  enemy1: { w: 1024, h: 1024 },
  enemy2: { w: 1024, h: 1024 },
  enemy3: { w: 1024, h: 1024 },
  enemy0: { w: 500, h: 500 },
  enemyX: { w: 500, h: 500 },
  regen: { w: 519, h: 497 },
  upgrade: { w: 569, h: 538 },
  platinumChip: { w: 888, h: 599 },
  healthBar: { w: 901, h: 215 },
  // FX sprites contain large transparent padding; use calibrated visible size for scaling.
  muzzle: { w: 745, h: 833 },
  towerHit: { w: 234, h: 237 },
  enemyDeathFrame: { w: 161, h: 150 }
}

let backgroundNativeSize = { w: 1080, h: 1920 }

const MENU_VISUAL_BOUNDS = {
  menuIcon: { minX: 8, minY: 12, maxX: 768, maxY: 322 },
  menuInfinite: { minX: 0, minY: 0, maxX: 729, maxY: 333 },
  menuStory: { minX: 0, minY: 0, maxX: 782, maxY: 311 },
  menuSettings: { minX: 2, minY: 0, maxX: 744, maxY: 356 },
  menuUpgrade: { minX: 0, minY: 0, maxX: 757, maxY: 350 },
  menuInfiniteEn: { minX: 13, minY: 0, maxX: 964, maxY: 272 },
  menuStoryEn: { minX: 4, minY: 0, maxX: 975, maxY: 262 },
  menuSettingsEn: { minX: 4, minY: 0, maxX: 959, maxY: 249 },
  menuUpgradeEn: { minX: 1, minY: 0, maxX: 972, maxY: 238 },
  instruction: { minX: 17, minY: 0, maxX: 1051, maxY: 909 },
  cancel: { minX: 4, minY: 0, maxX: 1344, maxY: 507 },
  pauseIcon: { minX: 3, minY: 1, maxX: 808, maxY: 503 },
  playIcon: { minX: 12, minY: 0, maxX: 964, maxY: 599 },
  settingsIngameIcon: { minX: 0, minY: 0, maxX: 810, maxY: 570 },
  homeIcon: { minX: 20, minY: 13, maxX: 741, maxY: 407 }
}

const LAYOUT = {
  towerXRatio: 0.5,
  towerYRatio: 0.5,
  gunPivotOffsetXRatio: 0,
  gunPivotOffsetYRatio: 0.12
}

const ENEMY_FRAME_ANGLES = [0, 120, 240, 360]
const normalizeEnemyFrameIndex = (index) => {
  const count = ENEMY_FRAME_ANGLES.length
  if (count <= 0) {
    return 0
  }
  const value = Math.floor(Number(index) || 0)
  return ((value % count) + count) % count
}
const getEnemyFrameIndexFromAngle = (angleDeg = 0) => {
  const normalized = ((Number(angleDeg) || 0) % 360 + 360) % 360
  let bestIndex = 0
  let bestDistance = Number.POSITIVE_INFINITY

  for (let i = 0; i < ENEMY_FRAME_ANGLES.length; i++) {
    const frameAngle = ((ENEMY_FRAME_ANGLES[i] % 360) + 360) % 360
    const rawDistance = Math.abs(frameAngle - normalized)
    const circularDistance = Math.min(rawDistance, 360 - rawDistance)
    if (circularDistance < bestDistance) {
      bestDistance = circularDistance
      bestIndex = i
    }
  }

  return bestIndex
}
const getNextEnemyFrameAngle = (enemy) => {
  const currentIndex = Number.isFinite(enemy?.frameAngleIndex)
    ? normalizeEnemyFrameIndex(enemy.frameAngleIndex)
    : getEnemyFrameIndexFromAngle(enemy?.angle ?? 0)
  const nextIndex = normalizeEnemyFrameIndex(currentIndex + 1)
  if (enemy) {
    enemy.frameAngleIndex = nextIndex
  }
  return ENEMY_FRAME_ANGLES[nextIndex]
}

const TOWER_VIS = {
  minX: 284,
  maxX: 752,
  minY: 146,
  maxY: 754
}

const TOWER_TOP_SIGNAL = {
  x: 516,
  y: 104
}

const GUN_VIS = {
  minX: 296,
  maxX: 1320,
  minY: 373,
  maxY: 648,
  pivotX: 370,
  muzzleX: 1319
}

// Calibrated against current gun2.png so muzzle effects spawn exactly at barrel tip.
const GUN_MUZZLE_CALIB = {
  spriteW: 1193,
  spriteH: 1024,
  tipX: 890,
  tipY: 516
}

const HEALTH_BAR_FILL_BOUNDS = {
  x: 125,
  y: 71,
  w: 644,
  h: 72
}
const TOWER_HIT_IMPACT_SCALE_FACTOR = 0.46
const ENEMY_DEATH_FRAME_SIZE = 1024 / 6
const ENEMY_DEATH_SIZE_FACTOR = 1.08

const FORMATION_SIDES = ["top", "right", "bottom", "left"]

const k = kaboom({
  canvas: gameCanvas,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  letterbox: !IS_MOBILE_FULLSCREEN,
  crisp: true,
  background: [0, 0, 0],
  touchToMouse: true,
  global: false
})

let sceneRestart = null
let sceneGoHome = null
let sceneRevive = null
let sceneTripleCoins = null
let sfxUnlocked = false
let soundEnabled = true
let sceneBackHandler = null
let detachArenaPointerListeners = null
const LANG_STORAGE_KEY = "last-signal-lang"
const AUTO_AIM_STORAGE_KEY = "last-signal-auto-aim"
const STORY_PROGRESS_STORAGE_KEY = "last-signal-story-progress"
const STORY_STATE_STORAGE_KEY = "last-signal-story-state"
const STORY_FIRST_COMPLETE_REWARD_STORAGE_KEY = "last-signal-story-first-complete-reward"
const ENDLESS_COINS_STORAGE_KEY = "last-signal-endless-coins"
const ENDLESS_STATS_STORAGE_KEY = "last-signal-endless-stats"
const ENDLESS_BEST_SCORE_STORAGE_KEY = "last-signal-endless-best-score"
const STORY_BEST_SCORE_STORAGE_KEY = "last-signal-story-best-score"
const LEGACY_BEST_SCORE_STORAGE_KEY = "last-signal-best-score"
let memoryStoryProgress = null
let memoryStoryState = null
let memoryStoryFirstCompleteRewardClaimed = null

const createDefaultEndlessStats = () => ({
  spread: 0,
  boost: 0,
  shield: 0,
  auto: 0,
  saber: 0,
  dronegun: 0
})

const sanitizeEndlessStats = (raw) => {
  const safe = createDefaultEndlessStats()
  if (!raw || typeof raw !== "object") {
    return safe
  }

  for (const id of ENDLESS_UPGRADE_IDS) {
    const rawValue =
      id === "boost" && (raw[id] === undefined || raw[id] === null)
        ? raw.gun
        : raw[id]
    const value = Number(rawValue)
    safe[id] = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0
  }

  return safe
}

const readSavedEndlessCoins = () => {
  try {
    const value = Number(localStorage.getItem(ENDLESS_COINS_STORAGE_KEY))
    return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0
  } catch {
    return 0
  }
}

const saveEndlessCoins = (value) => {
  try {
    localStorage.setItem(ENDLESS_COINS_STORAGE_KEY, String(Math.max(0, Math.floor(value))))
  } catch {
    // Ignore localStorage access errors.
  }
}

const readSavedEndlessStats = () => {
  try {
    const raw = localStorage.getItem(ENDLESS_STATS_STORAGE_KEY)
    if (!raw) {
      return createDefaultEndlessStats()
    }
    return sanitizeEndlessStats(JSON.parse(raw))
  } catch {
    return createDefaultEndlessStats()
  }
}

const saveEndlessStats = (stats) => {
  try {
    localStorage.setItem(ENDLESS_STATS_STORAGE_KEY, JSON.stringify(sanitizeEndlessStats(stats)))
  } catch {
    // Ignore localStorage access errors.
  }
}

const readSavedBestScore = (mode) => {
  const key = mode === "story" ? STORY_BEST_SCORE_STORAGE_KEY : ENDLESS_BEST_SCORE_STORAGE_KEY
  try {
    const primaryValue = Number(localStorage.getItem(key))
    if (Number.isFinite(primaryValue)) {
      return Math.max(0, Math.floor(primaryValue))
    }

    // Migrate legacy single best-score value into endless only.
    if (mode !== "story") {
      const legacyValue = Number(localStorage.getItem(LEGACY_BEST_SCORE_STORAGE_KEY))
      return Number.isFinite(legacyValue) ? Math.max(0, Math.floor(legacyValue)) : 0
    }

    return 0
  } catch {
    return 0
  }
}

const saveBestScore = (mode, value) => {
  const key = mode === "story" ? STORY_BEST_SCORE_STORAGE_KEY : ENDLESS_BEST_SCORE_STORAGE_KEY
  try {
    localStorage.setItem(key, String(Math.max(0, Math.floor(value))))
  } catch {
    // Ignore localStorage access errors.
  }
}

let endlessCoins = readSavedEndlessCoins()
let endlessUpgradeStats = readSavedEndlessStats()
let bestScoreEndless = readSavedBestScore("endless")
let bestScoreStory = readSavedBestScore("story")

const getEndlessUpgradeLevel = (id) => Math.max(0, Math.floor(endlessUpgradeStats[id] ?? 0))
const getEndlessUpgradeCost = (id, level) => {
  const baseCost = ENDLESS_UPGRADE_BASE_COST * Math.pow(ENDLESS_UPGRADE_COST_GROWTH, Math.max(0, level))
  const multiplier = id === "boost" ? ENDLESS_BOOST_COST_MULTIPLIER : 1
  return Math.max(1, Math.floor(baseCost * multiplier))
}

const getEndlessBoostMultiplierForLevel = (level) =>
  ENDLESS_BOOST_BASE_MULTIPLIER + Math.max(0, Math.floor(level)) * ENDLESS_BOOST_STEP

const getPlatinumChipBoostMultiplier = (isStoryMode) =>
  isStoryMode ? 1 : getEndlessBoostMultiplierForLevel(getEndlessUpgradeLevel("boost"))

const getEndlessTierMultiplier = (id, activeTier, isStoryMode) => {
  if (isStoryMode || activeTier <= 0) {
    return 1
  }
  const growth = ENDLESS_ABILITY_GROWTH[id] ?? 0
  return 1 + getEndlessUpgradeLevel(id) * growth * activeTier
}

const addEndlessCoins = (amount) => {
  const gain = Math.max(0, Math.floor(amount))
  if (gain <= 0) {
    return endlessCoins
  }

  endlessCoins += gain
  saveEndlessCoins(endlessCoins)
  return endlessCoins
}

const spendEndlessCoins = (amount) => {
  const cost = Math.max(0, Math.floor(amount))
  if (cost <= 0 || endlessCoins < cost) {
    return false
  }

  endlessCoins -= cost
  saveEndlessCoins(endlessCoins)
  return true
}

const setEndlessUpgradeLevel = (id, level) => {
  if (!ENDLESS_UPGRADE_IDS.includes(id)) {
    return
  }

  endlessUpgradeStats[id] = Math.max(0, Math.floor(level))
  saveEndlessStats(endlessUpgradeStats)
}

const getEnemyScoreValue = (kind) => {
  if (kind === "enemy1") {
    return 50
  }
  if (kind === "enemy2") {
    return 10
  }
  if (kind === "enemyx") {
    return 25
  }
  return 0
}

const getEndlessCoinTimeMultiplier = (elapsedSeconds = 0) => {
  const safeElapsed = Math.max(0, Number(elapsedSeconds) || 0)
  const steps = Math.floor(safeElapsed / ENDLESS_COIN_TIME_STEP_SECONDS)
  return clamp(
    1 + steps * ENDLESS_COIN_GROWTH_PER_STEP,
    1,
    ENDLESS_COIN_MAX_MULTIPLIER
  )
}

const getEnemyCoinReward = (kind, elapsedSeconds = 0) => {
  let baseReward = 0
  if (kind === "enemy1") {
    baseReward = randInt(5, 7)
  } else if (kind === "enemy2") {
    baseReward = randInt(1, 3)
  } else if (kind === "enemyx") {
    baseReward = 4
  } else {
    return 0
  }

  const multiplier = getEndlessCoinTimeMultiplier(elapsedSeconds)
  return Math.max(1, Math.floor(baseReward * multiplier))
}

const dispatchSceneBack = (event) => {
  if (typeof sceneBackHandler !== "function") {
    return false
  }

  const handled = sceneBackHandler()
  if (handled && event && typeof event.preventDefault === "function") {
    event.preventDefault()
  }

  return handled
}

document.addEventListener(
  "backbutton",
  (event) => {
    dispatchSceneBack(event)
  },
  false
)

const readSavedLanguage = () => {
  try {
    const lang = localStorage.getItem(LANG_STORAGE_KEY)
    if (lang === "tr" || lang === "en") {
      return lang
    }
  } catch {
    // Ignore localStorage access errors.
  }

  return "tr"
}

let currentLanguage = readSavedLanguage()
const readSavedAutoAim = () => {
  try {
    const raw = localStorage.getItem(AUTO_AIM_STORAGE_KEY)
    if (raw === "on") {
      return true
    }
    if (raw === "off") {
      return false
    }
  } catch {
    // Ignore localStorage access errors.
  }

  return false
}
let autoAimEnabled = readSavedAutoAim()

const t = (trText, enText) => (currentLanguage === "en" ? enText : trText)

const applyLanguage = (lang) => {
  if (lang !== "tr" && lang !== "en") {
    return
  }

  currentLanguage = lang

  const restartLabel = t("Tekrar Baslat", "Restart")
  restartBtn.textContent = restartLabel
  restartBtn.setAttribute("aria-label", restartLabel)
  restartBtn.setAttribute("title", restartLabel)

  if (reviveBtn) {
    const reviveLabel = t("Devam Et", "Continue")
    reviveBtn.textContent = reviveLabel
    reviveBtn.setAttribute("aria-label", reviveLabel)
    reviveBtn.setAttribute("title", reviveLabel)
  }

  if (tripleBtn) {
    const tripleLabel = t("Altin x3", "Gold x3")
    tripleBtn.textContent = tripleLabel
    tripleBtn.setAttribute("aria-label", tripleLabel)
    tripleBtn.setAttribute("title", tripleLabel)
  }

  if (homeBtn) {
    const homeLabel = t("Ana Menu", "Home")
    homeBtn.textContent = homeLabel
    homeBtn.setAttribute("aria-label", homeLabel)
    homeBtn.setAttribute("title", homeLabel)
  }

  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang)
  } catch {
    // Ignore localStorage access errors.
  }
}

const setAutoAimEnabled = (enabled) => {
  autoAimEnabled = Boolean(enabled)

  try {
    localStorage.setItem(AUTO_AIM_STORAGE_KEY, autoAimEnabled ? "on" : "off")
  } catch {
    // Ignore localStorage access errors.
  }
}

const readSavedStoryProgress = () => {
  if (memoryStoryProgress && typeof memoryStoryProgress === "object") {
    return {
      day: Math.max(1, Math.floor(Number(memoryStoryProgress.day) || 1)),
      wave: Math.max(1, Math.floor(Number(memoryStoryProgress.wave) || 1))
    }
  }

  try {
    const raw = localStorage.getItem(STORY_PROGRESS_STORAGE_KEY)
    if (!raw) {
      return null
    }

    const parsed = JSON.parse(raw)
    const day = Number(parsed?.day)
    const wave = Number(parsed?.wave)

    if (!Number.isFinite(day) || !Number.isFinite(wave)) {
      return null
    }

    const safe = {
      day: Math.max(1, Math.floor(day)),
      wave: Math.max(1, Math.floor(wave))
    }
    memoryStoryProgress = safe
    return safe
  } catch {
    return null
  }
}

const saveStoryProgress = (day, wave) => {
  memoryStoryProgress = {
    day: Math.max(1, Math.floor(day)),
    wave: Math.max(1, Math.floor(wave))
  }

  try {
    localStorage.setItem(
      STORY_PROGRESS_STORAGE_KEY,
      JSON.stringify({
        day: Math.max(1, Math.floor(day)),
        wave: Math.max(1, Math.floor(wave))
      })
    )
  } catch {
    // Ignore localStorage access errors.
  }
}

const clearStoryProgress = () => {
  memoryStoryProgress = null
  try {
    localStorage.removeItem(STORY_PROGRESS_STORAGE_KEY)
  } catch {
    // Ignore localStorage access errors.
  }
}

const readSavedStoryState = () => {
  if (memoryStoryState && typeof memoryStoryState === "object") {
    const day = Number(memoryStoryState.day)
    const wave = Number(memoryStoryState.wave)
    if (Number.isFinite(day) && Number.isFinite(wave)) {
      return {
        ...memoryStoryState,
        day: Math.max(1, Math.floor(day)),
        wave: Math.max(1, Math.floor(wave))
      }
    }
  }

  try {
    const raw = localStorage.getItem(STORY_STATE_STORAGE_KEY)
    if (!raw) {
      return null
    }

    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== "object") {
      return null
    }

    const day = Number(parsed.day)
    const wave = Number(parsed.wave)
    if (!Number.isFinite(day) || !Number.isFinite(wave)) {
      return null
    }

    const safe = {
      ...parsed,
      day: Math.max(1, Math.floor(day)),
      wave: Math.max(1, Math.floor(wave))
    }
    memoryStoryState = safe
    return safe
  } catch {
    return null
  }
}

const saveStoryState = (state) => {
  if (!state || typeof state !== "object") {
    return
  }

  memoryStoryState = { ...state }

  try {
    localStorage.setItem(STORY_STATE_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore localStorage access errors.
  }
}

const clearStoryState = () => {
  memoryStoryState = null
  try {
    localStorage.removeItem(STORY_STATE_STORAGE_KEY)
  } catch {
    // Ignore localStorage access errors.
  }
}

const hasClaimedStoryFirstCompleteReward = () => {
  if (typeof memoryStoryFirstCompleteRewardClaimed === "boolean") {
    return memoryStoryFirstCompleteRewardClaimed
  }

  try {
    const raw = localStorage.getItem(STORY_FIRST_COMPLETE_REWARD_STORAGE_KEY)
    const claimed = raw === "claimed"
    memoryStoryFirstCompleteRewardClaimed = claimed
    return claimed
  } catch {
    return false
  }
}

const markStoryFirstCompleteRewardClaimed = () => {
  memoryStoryFirstCompleteRewardClaimed = true
  try {
    localStorage.setItem(STORY_FIRST_COMPLETE_REWARD_STORAGE_KEY, "claimed")
  } catch {
    // Ignore localStorage access errors.
  }
}

applyLanguage(currentLanguage)

const SFX_MIN_INTERVAL_MS = Object.freeze({
  laserShoot: IS_LOW_END_MOBILE_RUNTIME ? 90 : 0,
  explosion: IS_LOW_END_MOBILE_RUNTIME ? 65 : 0,
  hitHurt: IS_LOW_END_MOBILE_RUNTIME ? 45 : 0,
  click: 0,
  powerUp: 0
})
const sfxLastPlayedAtMs = new Map()

const playSfx = (name, options = {}) => {
  if (!sfxUnlocked || !soundEnabled) {
    return
  }

  const minIntervalMs = SFX_MIN_INTERVAL_MS[name] ?? 0
  if (minIntervalMs > 0) {
    const nowMs =
      typeof performance !== "undefined" && typeof performance.now === "function"
        ? performance.now()
        : Date.now()
    const lastPlayedAtMs = sfxLastPlayedAtMs.get(name) ?? -Infinity
    if (nowMs - lastPlayedAtMs < minIntervalMs) {
      return
    }
    sfxLastPlayedAtMs.set(name, nowMs)
  }

  try {
    k.play(name, options)
  } catch {
    // Ignore playback failures on unsupported environments.
  }
}

const loadBackgroundSprite = async () => {
  const src = `assets/background.png?v=${ASSET_REV}`

  const dims = await new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      resolve({
        w: img.naturalWidth || img.width,
        h: img.naturalHeight || img.height
      })
    }
    img.onerror = () => reject(new Error(`Background image failed to load: ${src}`))
    img.src = src
  })

  backgroundNativeSize = {
    w: Math.max(1, Number(dims.w) || 1080),
    h: Math.max(1, Number(dims.h) || 1920)
  }

  await k.loadSprite("background", src)
}

const loadAssets = async (onProgress = null) => {
  const jobs = [
    loadBackgroundSprite(),
    k.loadSprite("menuIcon", `assets/icon.png?v=${ASSET_REV}`),
    k.loadSprite("menuInfinite", `assets/buton-sonsuz.png?v=${ASSET_REV}`),
    k.loadSprite("menuStory", `assets/buton-hikaye.png?v=${ASSET_REV}`),
    k.loadSprite("menuSettings", `assets/buton-ayarlar.png?v=${ASSET_REV}`),
    k.loadSprite("menuUpgrade", `assets/buton-yukseltme.png?v=${ASSET_REV}`),
    k.loadSprite("menuInfiniteEn", `assets/buton-infinite.png?v=${ASSET_REV}`),
    k.loadSprite("menuStoryEn", `assets/buton-story.png?v=${ASSET_REV}`),
    k.loadSprite("menuSettingsEn", `assets/buton-settings.png?v=${ASSET_REV}`),
    k.loadSprite("menuUpgradeEn", `assets/buton-upgrade.png?v=${ASSET_REV}`),
    k.loadSprite("instruction", `assets/instruction.png?v=${ASSET_REV}`),
    k.loadSprite("cancel", `assets/cancel.png?v=${ASSET_REV}`),
    k.loadSprite("pauseIcon", `assets/pause.png?v=${ASSET_REV}`),
    k.loadSprite("playIcon", `assets/play.png?v=${ASSET_REV}`),
    k.loadSprite("settingsIngameIcon", `assets/settings-ingame.png?v=${ASSET_REV}`),
    k.loadSprite("homeIcon", `assets/home.png?v=${ASSET_REV}`),
    k.loadSprite("terminal", `assets/terminal.png?v=${ASSET_REV}`),
    k.loadSprite("up2x", `assets/2x.png?v=${ASSET_REV}`),
    k.loadSprite("up3x", `assets/3x.png?v=${ASSET_REV}`),
    k.loadSprite("up5x", `assets/5x.png?v=${ASSET_REV}`),
    k.loadSprite("upDouble", `assets/double.png?v=${ASSET_REV}`),
    k.loadSprite("upTriple", `assets/triple.png?v=${ASSET_REV}`),
    k.loadSprite("upQuintuple", `assets/Quintuple.png?v=${ASSET_REV}`),
    k.loadSprite("up3s", `assets/3s.png?v=${ASSET_REV}`),
    k.loadSprite("up5s", `assets/5s.png?v=${ASSET_REV}`),
    k.loadSprite("up5sPlus", `assets/5s+.png?v=${ASSET_REV}`),
    k.loadSprite("upLaserTurret", `assets/laser-turret.png?v=${ASSET_REV}`),
    k.loadSprite("upAutoTurret", `assets/auto-turret.png?v=${ASSET_REV}`),
    k.loadSprite("upSaber1", `assets/saber1.png?v=${ASSET_REV}`),
    k.loadSprite("upSaber2", `assets/saber2.png?v=${ASSET_REV}`),
    k.loadSprite("upSaber3", `assets/saber3.png?v=${ASSET_REV}`),
    k.loadSprite("upStat", `assets/upstat.png?v=${ASSET_REV}`),
    k.loadSprite("coinUi", `assets/coin.png?v=${ASSET_REV}`),
    k.loadSprite("upDroneGun1", `assets/dronegun1.png?v=${ASSET_REV}`),
    k.loadSprite("upDroneGun2", `assets/dronegun2.png?v=${ASSET_REV}`),
    k.loadSprite("upDroneGun3", `assets/dronegun3.png?v=${ASSET_REV}`),
    k.loadSprite("tower", `assets/tower.png?v=${ASSET_REV}`),
    k.loadSprite("gun", `assets/gun2.png?v=${ASSET_REV}`),
    k.loadSprite("bullet", `assets/bullet.png?v=${ASSET_REV}`),
    k.loadSprite("drone", `assets/drone.png?v=${ASSET_REV}`),
    k.loadSprite("lightsaber", `assets/lightsaber.png?v=${ASSET_REV}`),
    k.loadSprite("enemy1", `assets/enemy-1.png?v=${ENEMY_ASSET_REV}`),
    k.loadSprite("enemy2", `assets/enemy-2.png?v=${ENEMY_ASSET_REV}`),
    k.loadSprite("enemy3", `assets/enemy-3.png?v=${ENEMY_ASSET_REV}`),
    k.loadSprite("enemy0", `assets/enemy-0.png?v=${ENEMY_ASSET_REV}`),
    k.loadSprite("enemyX", `assets/enemy-x.png?v=${ENEMY_ASSET_REV}`),
    k.loadSprite("regen", `assets/pickup-regen.png?v=${ASSET_REV}`),
    k.loadSprite("upgrade", `assets/pickup-upgrade.png?v=${ASSET_REV}`),
    k.loadSprite("platinumChip", `assets/platinum-chip.png?v=${ASSET_REV}`),
    k.loadSprite("healthBar", `assets/health-bar.png?v=${ASSET_REV}`),
    k.loadSprite("muzzle", "effects/gun-explosion.png"),
    k.loadSprite("towerHit", "effects/data-insert.png"),
    k.loadSound("laserShoot", "sounds/laserShoot.wav"),
    k.loadSound("explosion", "sounds/explosion.wav"),
    k.loadSound("hitHurt", "sounds/hitHurt.wav"),
    k.loadSound("click", "sounds/click.wav"),
    k.loadSound("powerUp", "sounds/powerUp.wav"),
    k.loadSprite("enemyDeath", "effects/enemy-death.png", {
      sliceX: 6,
      sliceY: 6,
      anims: {
        burst: {
          from: 0,
          to: 35,
          speed: 60,
          loop: false
        }
      }
    })
  ]

  if (typeof onProgress === "function") {
    onProgress(0)
    let loaded = 0
    await Promise.all(
      jobs.map((job) =>
        Promise.resolve(job).then((result) => {
          loaded += 1
          onProgress(loaded / jobs.length)
          return result
        })
      )
    )
    return
  }

  await Promise.all(jobs)
}

const direction = (angleRad) => k.vec2(Math.cos(angleRad), Math.sin(angleRad))

const spawnFromEdge = (w, h, margin) => {
  const edge = Math.floor(Math.random() * 4)

  if (edge === 0) {
    return k.vec2(rand(-margin, w + margin), -margin)
  }
  if (edge === 1) {
    return k.vec2(w + margin, rand(-margin, h + margin))
  }
  if (edge === 2) {
    return k.vec2(rand(-margin, w + margin), h + margin)
  }

  return k.vec2(-margin, rand(-margin, h + margin))
}

const distance = (a, b) => {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return Math.sqrt(dx * dx + dy * dy)
}

const distanceSq = (a, b) => {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return dx * dx + dy * dy
}

const distanceSqXY = (ax, ay, bx, by) => {
  const dx = ax - bx
  const dy = ay - by
  return dx * dx + dy * dy
}

const pointSegmentDistanceSq = (p, a, b) => {
  const abX = b.x - a.x
  const abY = b.y - a.y
  const abLenSq = abX * abX + abY * abY

  if (abLenSq <= 0.00001) {
    return distanceSq(p, a)
  }

  const apX = p.x - a.x
  const apY = p.y - a.y
  const t = clamp((apX * abX + apY * abY) / abLenSq, 0, 1)
  const closestX = a.x + abX * t
  const closestY = a.y + abY * t

  return distanceSqXY(p.x, p.y, closestX, closestY)
}

const pointRectDistanceSq = (p, rect) => {
  const cx = clamp(p.x, rect.x, rect.x + rect.w)
  const cy = clamp(p.y, rect.y, rect.y + rect.h)
  return distanceSqXY(p.x, p.y, cx, cy)
}

const pointSegmentDistance = (p, a, b) => {
  const ab = k.vec2(b.x - a.x, b.y - a.y)
  const abLenSq = ab.x * ab.x + ab.y * ab.y

  if (abLenSq <= 0.00001) {
    return {
      dist: distance(p, a),
      closest: k.vec2(a.x, a.y)
    }
  }

  const ap = k.vec2(p.x - a.x, p.y - a.y)
  const t = clamp((ap.x * ab.x + ap.y * ab.y) / abLenSq, 0, 1)
  const closest = k.vec2(a.x + ab.x * t, a.y + ab.y * t)

  return {
    dist: distance(p, closest),
    closest
  }
}

const pointRectDistance = (p, rect) => {
  const cx = clamp(p.x, rect.x, rect.x + rect.w)
  const cy = clamp(p.y, rect.y, rect.y + rect.h)
  const closest = k.vec2(cx, cy)

  return {
    dist: distance(p, closest),
    closest
  }
}

const rotateVec = (v, angleRad) =>
  k.vec2(
    v.x * Math.cos(angleRad) - v.y * Math.sin(angleRad),
    v.x * Math.sin(angleRad) + v.y * Math.cos(angleRad)
  )

const getMenuSpriteLayout = (spriteName, nativeSize, targetVisibleW) => {
  const bounds = MENU_VISUAL_BOUNDS[spriteName] ?? {
    minX: 0,
    minY: 0,
    maxX: nativeSize.w,
    maxY: nativeSize.h
  }

  const visibleW = Math.max(1, bounds.maxX - bounds.minX)
  const visibleH = Math.max(1, bounds.maxY - bounds.minY)
  const scale = targetVisibleW / visibleW
  const visibleCenterX = (bounds.minX + bounds.maxX) * 0.5
  const visibleCenterY = (bounds.minY + bounds.maxY) * 0.5
  const offsetX = (nativeSize.w * 0.5 - visibleCenterX) * scale
  const offsetY = (nativeSize.h * 0.5 - visibleCenterY) * scale

  return {
    scale,
    offsetX,
    offsetY,
    visibleW: targetVisibleW,
    visibleH: visibleH * scale
  }
}

k.scene("menu", () => {
  hideStoryLog()
  if (detachArenaPointerListeners) {
    detachArenaPointerListeners()
    detachArenaPointerListeners = null
  }

  sceneBackHandler = null
  sceneRestart = null
  sceneGoHome = null
  sceneRevive = null
  sceneTripleCoins = null

  const w = k.width()
  const h = k.height()

  hud.classList.add("hidden")
  hideOverlay()

  const bgScale = Math.max(w / backgroundNativeSize.w, h / backgroundNativeSize.h)
  k.add([
    k.sprite("background"),
    k.pos(w * 0.5, h * 0.5),
    k.anchor("center"),
    k.scale(bgScale),
    k.z(-20)
  ])

  k.add([
    k.rect(w, h),
    k.pos(0, 0),
    k.color(6, 10, 8),
    k.opacity(0.44),
    k.z(-19)
  ])

  const isEnglishMenu = currentLanguage === "en"
  const savedStoryState = readSavedStoryState()
  const savedStoryProgress = readSavedStoryProgress()
  const canContinueStory = Boolean(savedStoryState || savedStoryProgress)

  const buttonX = w * 0.5
  const iconTargetVisibleW = Math.min(w * 0.64, 356)
  const iconLayout = getMenuSpriteLayout("menuIcon", NATIVE.menuIcon, iconTargetVisibleW)
  const iconBaseY = h * 0.18
  const continueIconLift = canContinueStory ? Math.min(h * 0.11, 96) : 0
  const iconY = canContinueStory
    ? Math.max(h * 0.085, iconBaseY - continueIconLift)
    : iconBaseY

  k.add([
    k.sprite("menuIcon"),
    k.pos(buttonX + iconLayout.offsetX + 2, iconY + iconLayout.offsetY + 3),
    k.anchor("center"),
    k.scale(iconLayout.scale),
    k.color(0, 0, 0),
    k.opacity(0.38),
    k.z(10)
  ])

  k.add([
    k.sprite("menuIcon"),
    k.pos(buttonX + iconLayout.offsetX, iconY + iconLayout.offsetY),
    k.anchor("center"),
    k.scale(iconLayout.scale),
    k.z(11)
  ])

  const instructionTargetW = clamp(w * 0.18, 84, 128)
  const instructionLayout = getMenuSpriteLayout("instruction", NATIVE.instruction, instructionTargetW)
  const instructionY = instructionLayout.visibleH * 0.5 + 10
  const instructionX = w - instructionLayout.visibleW * 0.5 - 10

  k.add([
    k.sprite("instruction"),
    k.pos(instructionX + instructionLayout.offsetX + 2, instructionY + instructionLayout.offsetY + 3),
    k.anchor("center"),
    k.scale(instructionLayout.scale),
    k.color(0, 0, 0),
    k.opacity(0.32),
    k.z(13)
  ])

  const instructionButton = k.add([
    k.sprite("instruction"),
    k.pos(instructionX + instructionLayout.offsetX, instructionY + instructionLayout.offsetY),
    k.anchor("center"),
    k.scale(instructionLayout.scale),
    k.opacity(0.94),
    k.z(14)
  ])

  const instructionHit = k.add([
    k.rect(instructionLayout.visibleW * 0.92, instructionLayout.visibleH * 0.92),
    k.pos(instructionX, instructionY),
    k.anchor("center"),
    k.opacity(0),
    k.area(),
    k.z(15)
  ])

  instructionHit.onHover(() => {
    instructionButton.scale = k.vec2(instructionLayout.scale * 1.03)
    instructionButton.opacity = 1
  })
  instructionHit.onHoverEnd(() => {
    instructionButton.scale = k.vec2(instructionLayout.scale)
    instructionButton.opacity = 0.94
  })
  instructionHit.onClick(() => {
    sfxUnlocked = true
    playSfx("click", {
      volume: 0.38,
      speed: 1
    })
    k.go("instructions")
  })

  const continueStory = () => {
    const source = savedStoryState ?? savedStoryProgress
    const stateDay = Number(source?.day)
    const stateWave = Number(source?.wave)

    k.go("arena", {
      mode: "story",
      storyDay: Number.isFinite(stateDay) ? stateDay : 1,
      storyWave: Number.isFinite(stateWave) ? stateWave : 1,
      storyResume: true,
      storyState: savedStoryState ?? null
    })
  }

  const menuButtonDefs = isEnglishMenu
    ? [
        {
          sprite: "menuStoryEn",
          native: NATIVE.menuStoryEn,
          enabled: true,
          onClick: () => {
            playSfx("click", {
              volume: 0.38,
              speed: 1
            })
            clearStoryProgress()
            clearStoryState()
            k.go("arena", {
              mode: "story",
              storyDay: 1,
              storyWave: 1,
              storyResume: false
            })
          }
        },
        {
          sprite: "menuInfiniteEn",
          native: NATIVE.menuInfiniteEn,
          enabled: true,
          onClick: () => {
            playSfx("click", {
              volume: 0.38,
              speed: 1
            })
            k.go("arena")
          }
        },
        {
          sprite: "menuUpgradeEn",
          native: NATIVE.menuUpgradeEn,
          targetWFactor: 1,
          enabled: true,
          onClick: () => {
            playSfx("click", {
              volume: 0.38,
              speed: 1
            })
            k.go("upgrades")
          }
        },
        {
          sprite: "menuSettingsEn",
          native: NATIVE.menuSettingsEn,
          enabled: true,
          onClick: () => {
            playSfx("click", {
              volume: 0.38,
              speed: 1
            })
            k.go("settings")
          }
        }
      ]
    : [
        {
          sprite: "menuStory",
          native: NATIVE.menuStory,
          enabled: true,
          onClick: () => {
            playSfx("click", {
              volume: 0.38,
              speed: 1
            })
            clearStoryProgress()
            clearStoryState()
            k.go("arena", {
              mode: "story",
              storyDay: 1,
              storyWave: 1,
              storyResume: false
            })
          }
        },
        {
          sprite: "menuInfinite",
          native: NATIVE.menuInfinite,
          enabled: true,
          onClick: () => {
            playSfx("click", {
              volume: 0.38,
              speed: 1
            })
            k.go("arena")
          }
        },
        {
          sprite: "menuUpgrade",
          native: NATIVE.menuUpgrade,
          targetWFactor: 1,
          enabled: true,
          onClick: () => {
            playSfx("click", {
              volume: 0.38,
              speed: 1
            })
            k.go("upgrades")
          }
        },
        {
          sprite: "menuSettings",
          native: NATIVE.menuSettings,
          enabled: true,
          onClick: () => {
            playSfx("click", {
              volume: 0.38,
              speed: 1
            })
            k.go("settings")
          }
        }
      ]

  let buttonTargetVisibleW = isEnglishMenu ? Math.min(w * 0.72, 360) : Math.min(w * 0.76, 390)
  let buttonGap = isEnglishMenu ? Math.min(h * 0.042, 40) : Math.min(h * 0.037, 34)

  let menuBodyTop = iconY + iconLayout.visibleH * 0.5

  const buildLayouts = (targetVisibleW) =>
    menuButtonDefs.map((def) => ({
      ...def,
      layout: getMenuSpriteLayout(
        def.sprite,
        def.native,
        targetVisibleW * (def.targetWFactor ?? 1)
      )
    }))

  let buttonLayouts = buildLayouts(buttonTargetVisibleW)
  const buttonsTopBasePad = Math.min(h * 0.05, 48)
  const continueSlotPad = canContinueStory ? clamp(h * 0.14, 88, 140) : 0
  const buttonsTop = menuBodyTop + buttonsTopBasePad + continueSlotPad
  const computeTotalButtonsH = (layouts, gap) =>
    layouts.reduce((sum, item) => sum + item.layout.visibleH, 0) + gap * Math.max(0, layouts.length - 1)
  let totalButtonsH = computeTotalButtonsH(buttonLayouts, buttonGap)
  const maxButtonsBottom = h * 0.9
  const availableButtonsH = maxButtonsBottom - buttonsTop

  if (totalButtonsH > availableButtonsH) {
    const squeeze = clamp(availableButtonsH / totalButtonsH, 0.72, 1)
    buttonTargetVisibleW *= squeeze
    buttonGap *= squeeze
    buttonLayouts = buildLayouts(buttonTargetVisibleW)
    totalButtonsH = computeTotalButtonsH(buttonLayouts, buttonGap)
  }

  const makeMenuButton = (entry, y) => {
    const { sprite, enabled, onClick, layout } = entry
    const interactive = enabled && typeof onClick === "function"
    const buttonHitW = layout.visibleW * 0.9
    const buttonHitH = clamp(layout.visibleH * 0.72, 62, 108)

    k.add([
      k.sprite(sprite),
      k.pos(buttonX + layout.offsetX + 3, y + layout.offsetY + 6),
      k.anchor("center"),
      k.scale(layout.scale),
      k.color(0, 0, 0),
      k.opacity(enabled ? 0.34 : 0.2),
      k.z(10)
    ])

    const button = k.add([
      k.sprite(sprite),
      k.pos(buttonX + layout.offsetX, y + layout.offsetY),
      k.anchor("center"),
      k.scale(layout.scale),
      k.opacity(enabled ? 1 : 0.58),
      k.z(12)
    ])

    const hit = interactive
      ? k.add([
          k.rect(buttonHitW, buttonHitH),
          k.pos(buttonX, y),
          k.anchor("center"),
          k.opacity(0),
          k.area(),
          k.z(13)
        ])
      : null

    if (!enabled) {
      k.add([
        k.text(t("YAKINDA", "SOON"), {
          size: 18
        }),
        k.pos(buttonX, y + buttonHitH * 0.58),
        k.anchor("center"),
        k.color(140, 164, 140),
        k.z(13)
      ])
    } else if (interactive && hit) {
      hit.onHover(() => {
        button.scale = k.vec2(layout.scale * 1.03)
      })
      hit.onHoverEnd(() => {
        button.scale = k.vec2(layout.scale)
      })
      hit.onClick(() => {
        sfxUnlocked = true
        onClick()
      })
    }
  }

  const buttonCenterYs = []
  let yCursor = buttonsTop
  buttonLayouts.forEach((entry, idx) => {
    buttonCenterYs.push(yCursor + entry.layout.visibleH * 0.5)
    yCursor += entry.layout.visibleH + (idx < buttonLayouts.length - 1 ? buttonGap : 0)
  })

  if (!isEnglishMenu && buttonCenterYs.length > 1) {
    const anchorCenterY = buttonCenterYs[0]
    const compressedGap = buttonGap * 0.55
    let nextTop = anchorCenterY + buttonLayouts[0].layout.visibleH * 0.5 + compressedGap

    for (let i = 1; i < buttonLayouts.length; i++) {
      const currentH = buttonLayouts[i].layout.visibleH
      buttonCenterYs[i] = nextTop + currentH * 0.5
      nextTop += currentH + compressedGap
    }
  }

  if (canContinueStory && buttonLayouts.length > 0 && buttonCenterYs.length > 0) {
    const iconBottom = iconY + iconLayout.visibleH * 0.5
    const firstButtonTop = buttonCenterYs[0] - buttonLayouts[0].layout.visibleH * 0.5
    const gapH = Math.max(1, firstButtonTop - iconBottom)
    const continueTargetVisibleW = clamp(buttonLayouts[0].layout.visibleW * 0.92, 240, 360) / 2
    let continueLayout = getMenuSpriteLayout("playIcon", NATIVE.playIcon, continueTargetVisibleW)
    const maxContinueH = gapH * 0.97
    if (continueLayout.visibleH > maxContinueH) {
      const shrink = clamp(maxContinueH / continueLayout.visibleH, 0.12, 1)
      continueLayout = getMenuSpriteLayout("playIcon", NATIVE.playIcon, continueTargetVisibleW * shrink)
    }

    const continueY = (iconBottom + firstButtonTop) * 0.5
    const continueHitW = continueLayout.visibleW * 0.84
    const continueHitH = Math.max(44, continueLayout.visibleH * 0.74)

    k.add([
      k.sprite("playIcon"),
      k.pos(buttonX + continueLayout.offsetX + 3, continueY + continueLayout.offsetY + 5),
      k.anchor("center"),
      k.scale(continueLayout.scale),
      k.color(0, 0, 0),
      k.opacity(0.34),
      k.z(10)
    ])

    const continueBtn = k.add([
      k.sprite("playIcon"),
      k.pos(buttonX + continueLayout.offsetX, continueY + continueLayout.offsetY),
      k.anchor("center"),
      k.scale(continueLayout.scale),
      k.z(12)
    ])

    const continueHit = k.add([
      k.rect(continueHitW, continueHitH),
      k.pos(buttonX, continueY),
      k.anchor("center"),
      k.opacity(0),
      k.area(),
      k.z(13)
    ])

    continueHit.onHover(() => {
      continueBtn.scale = k.vec2(continueLayout.scale * 1.03)
    })
    continueHit.onHoverEnd(() => {
      continueBtn.scale = k.vec2(continueLayout.scale)
    })
    continueHit.onClick(() => {
      sfxUnlocked = true
      playSfx("click", {
        volume: 0.38,
        speed: 1
      })
      continueStory()
    })
  }

  buttonLayouts.forEach((entry, idx) => {
    makeMenuButton(entry, buttonCenterYs[idx])
  })
})

k.scene("instructions", () => {
  if (detachArenaPointerListeners) {
    detachArenaPointerListeners()
    detachArenaPointerListeners = null
  }

  sceneRestart = null
  sceneGoHome = null
  sceneRevive = null
  sceneTripleCoins = null
  let detailOpen = false
  let closeDetail = () => false
  sceneBackHandler = () => {
    if (detailOpen) {
      closeDetail()
      return true
    }
    k.go("menu")
    return true
  }

  const w = k.width()
  const h = k.height()

  hud.classList.add("hidden")
  hideOverlay()

  const bgScale = Math.max(w / backgroundNativeSize.w, h / backgroundNativeSize.h)
  k.add([
    k.sprite("background"),
    k.pos(w * 0.5, h * 0.5),
    k.anchor("center"),
    k.scale(bgScale),
    k.z(-20)
  ])

  k.add([
    k.rect(w, h),
    k.pos(0, 0),
    k.color(6, 10, 8),
    k.opacity(0.58),
    k.z(-19)
  ])

  const panelTargetW = Math.min(w * 0.94, 560)
  const panelLayout = getMenuSpriteLayout("terminal", NATIVE.terminal, panelTargetW)
  const panelCenter = k.vec2(w * 0.5, h * 0.54)
  const panelLeft = panelCenter.x - panelLayout.visibleW * 0.5
  const panelTop = panelCenter.y - panelLayout.visibleH * 0.5

  k.add([
    k.sprite("terminal"),
    k.pos(panelCenter.x + panelLayout.offsetX + 2, panelCenter.y + panelLayout.offsetY + 3),
    k.anchor("center"),
    k.scale(panelLayout.scale),
    k.color(0, 0, 0),
    k.opacity(0.34),
    k.z(10)
  ])

  k.add([
    k.sprite("terminal"),
    k.pos(panelCenter.x + panelLayout.offsetX, panelCenter.y + panelLayout.offsetY),
    k.anchor("center"),
    k.scale(panelLayout.scale),
    k.z(11)
  ])

  k.add([
    k.text(t("Dusmanlar, Simgeler ve Yetenekler", "Enemies, Symbols & Abilities"), {
      size: clamp(Math.round(panelLayout.visibleW * 0.038), 14, 18)
    }),
    k.pos(panelCenter.x, panelTop + panelLayout.visibleH * 0.13),
    k.anchor("center"),
    k.color(206, 246, 198),
    k.z(12.8)
  ])

  const cancelTargetW = clamp(Math.min(w, h) * 0.32, 148, 208)
  const cancelLayout = getMenuSpriteLayout("cancel", NATIVE.cancel, cancelTargetW)
  const cancelX = panelCenter.x
  const cancelY = Math.min(
    h - cancelLayout.visibleH * 0.44 - 8,
    panelTop + panelLayout.visibleH + cancelLayout.visibleH * 0.95
  )

  k.add([
    k.sprite("cancel"),
    k.pos(cancelX + cancelLayout.offsetX + 2, cancelY + cancelLayout.offsetY + 3),
    k.anchor("center"),
    k.scale(cancelLayout.scale),
    k.color(0, 0, 0),
    k.opacity(0.32),
    k.z(13)
  ])

  const closeBtn = k.add([
    k.sprite("cancel"),
    k.pos(cancelX + cancelLayout.offsetX, cancelY + cancelLayout.offsetY),
    k.anchor("center"),
    k.scale(cancelLayout.scale),
    k.opacity(0.94),
    k.z(14)
  ])

  const closeHit = k.add([
    k.rect(cancelLayout.visibleW * 0.9, cancelLayout.visibleH * 0.88),
    k.pos(cancelX, cancelY),
    k.anchor("center"),
    k.opacity(0),
    k.area(),
    k.z(15)
  ])

  closeHit.onHover(() => {
    closeBtn.scale = k.vec2(cancelLayout.scale * 1.03)
    closeBtn.opacity = 1
  })
  closeHit.onHoverEnd(() => {
    closeBtn.scale = k.vec2(cancelLayout.scale)
    closeBtn.opacity = 0.94
  })
  closeHit.onClick(() => {
    sfxUnlocked = true
    playSfx("click", {
      volume: 0.38,
      speed: 1
    })
    k.go("menu")
  })

  const innerX = panelLeft + panelLayout.visibleW * 0.145
  const innerY = panelTop + panelLayout.visibleH * 0.2
  const innerW = panelLayout.visibleW * 0.71
  const innerH = panelLayout.visibleH * 0.64

  k.add([
    k.rect(innerW, innerH),
    k.pos(innerX, innerY),
    k.anchor("topleft"),
    k.color(8, 10, 12),
    k.opacity(0.72),
    k.z(11.5)
  ])

  const controlsW = 18
  const viewPad = 10
  const viewX = innerX + viewPad
  const viewY = innerY + viewPad
  const viewW = innerW - viewPad * 2
  const viewH = innerH - viewPad * 2
  const contentW = viewW - controlsW - 8
  const cardGap = 7
  const cardH = clamp(viewH * 0.3, 84, 108)
  const iconBoxW = clamp(cardH * 0.58, 44, 66)
  const iconTarget = cardH * 0.5
  const textLeftPad = 12
  const iconLocalX = textLeftPad + iconBoxW * 0.5
  const textLocalX = textLeftPad + iconBoxW
  const textW = Math.max(92, contentW - iconBoxW - 18)
  const titleSize = clamp(Math.round(contentW * 0.072), 11, 14)
  const descSize = clamp(Math.round(contentW * 0.058), 9, 12)
  const titleYInset = 10
  const descYInset = Math.max(34, cardH * 0.44)

  const scrollClip = k.add([
    k.pos(viewX, viewY),
    k.anchor("topleft"),
    k.mask("intersect"),
    k.z(12.05),
    {
      draw() {
        k.drawRect({
          pos: k.vec2(0, 0),
          width: contentW,
          height: viewH,
          color: k.rgb(255, 255, 255),
          opacity: 1
        })
      }
    }
  ])

  const infoDefs = [
    {
      sprite: "enemy2",
      trTitle: "Dusman / Standart",
      enTitle: "Enemy / Standard",
      trDesc: "Temel saldiri birimi.",
      enDesc: "Baseline attack unit.",
      trDetail: "Yogun dalgalarda sayica fazla gelir. Kuleye ulasinca dusuk ama surekli hasar verir.",
      enDetail: "Appears in high numbers. Deals low but constant damage when reaching the core."
    },
    {
      sprite: "enemy1",
      trTitle: "Dusman / Agir",
      enTitle: "Enemy / Heavy",
      trDesc: "Yuksek canli agir birim.",
      enDesc: "High-health heavy unit.",
      trDetail: "Dayaniklidir ve kuleye temasinda yuksek hasar uygular. Oncelik hedefi olarak temizlenmelidir.",
      enDetail: "Very durable and hits hard on contact. Should be focused before lighter enemies."
    },
    {
      sprite: "enemyX",
      trTitle: "Dusman / X",
      enTitle: "Enemy / X",
      trDesc: "Kritik tehdit birimi.",
      enDesc: "Critical threat unit.",
      trDetail: "Hikaye modunda kuleye ulasan her enemy-x ustteki enemy-x sayacini arttirir ve ekstra baski yaratir.",
      enDetail: "Each enemy-x that reaches the core in story mode increases the top enemy-x counter and pressure."
    },
    {
      sprite: "enemy0",
      trTitle: "Dusman / EMP",
      enTitle: "Enemy / EMP",
      trDesc: "Dalga tetikleyen ozel birim.",
      enDesc: "Special wave-trigger unit.",
      trDetail: "Yok edildiginde EMP dalgasi yayar. Dalga, yakindaki dusmanlari temizleyip sahayi sifirlar.",
      enDetail: "Triggers an EMP shockwave on death, clearing nearby enemies and resetting pressure."
    },
    {
      sprite: "enemy3",
      trTitle: "Dusman / Kurye",
      enTitle: "Enemy / Courier",
      trDesc: "Ganime tasiyan birim.",
      enDesc: "Loot-carrying unit.",
      trDetail: "Imha edildiginde can, yukseltme ya da diger kaynaklari dusurebilir.",
      enDetail: "Can drop regen, upgrades, or other resources when destroyed."
    },
    {
      sprite: "regen",
      trTitle: "Simge / Onarim",
      enTitle: "Symbol / Regen",
      trDesc: "Can yenileme simgesi.",
      enDesc: "Health restore symbol.",
      trDetail: "Toplandiginda kulenin canini anlik arttirir. Kritik dalgalarda hayatta kalma aracidir.",
      enDetail: "Instantly restores core health on pickup. Crucial for surviving difficult waves."
    },
    {
      sprite: "upgrade",
      trTitle: "Simge / Yukseltme",
      enTitle: "Symbol / Upgrade",
      trDesc: "Terminal secimi ilerletir.",
      enDesc: "Progresses terminal selection.",
      trDetail: "Her 3 adet toplandiginda terminal acilir ve 3 farkli guclendirme secenegi sunulur.",
      enDetail: "Every 3 pickups opens the terminal and offers 3 upgrade choices."
    },
    {
      sprite: "platinumChip",
      trTitle: "Simge / Platinum Chip",
      enTitle: "Symbol / Platinum Chip",
      trDesc: "Gecici boost kaynagi.",
      enDesc: "Temporary boost resource.",
      trDetail: "Sonsuz modda birikir. Gereken adede ulasinca gecici hasar carpani aktiflestirilebilir.",
      enDetail: "Accumulates in endless mode. When full, it enables a temporary damage multiplier."
    },
    {
      sprite: "coinUi",
      trTitle: "Simge / Coin",
      enTitle: "Symbol / Coin",
      trDesc: "Sonsuz mod para birimi.",
      enDesc: "Endless mode currency.",
      trDetail: "Yukseltme ekraninda kalici guc artislari satin almak icin kullanilir.",
      enDetail: "Used in upgrades screen to buy permanent power improvements."
    },
    {
      sprite: "terminal",
      trTitle: "Terminal / Secim",
      enTitle: "Terminal / Selection",
      trDesc: "Anlik guclendirme secim paneli.",
      enDesc: "In-run upgrade selection panel.",
      trDetail: "Secimler su hatlardan gelir: Paralel-I/II/III, Namlu 2/3/5, E.K.-I/II/III, Taret-I/II/III, Saber-I/II/III, DG-I/II/III.",
      enDetail: "Choices come from these lines: Parallel-I/II/III, Barrel 2/3/5, E.K.-I/II/III, Turret-I/II/III, Saber-I/II/III, DG-I/II/III."
    },
    {
      sprite: "up2x",
      trTitle: "Yetenek / Paralel-I/II/III",
      enTitle: "Ability / Parallel-I/II/III",
      trDesc: "Mermi paralelligini arttirir.",
      enDesc: "Increases parallel shot pattern.",
      trDetail: "Ana atis hattinda daha fazla mermi olusturarak tek atista alan kontrolunu guclendirir.",
      enDetail: "Adds more lanes to the main shot pattern, improving area control per shot."
    },
    {
      sprite: "upDouble",
      trTitle: "Yetenek / Namlu 2/3/5",
      enTitle: "Ability / Barrel 2/3/5",
      trDesc: "Ayni anda ates eden namlu sayisi.",
      enDesc: "Simultaneous barrel count.",
      trDetail: "Kule cevresinde ek namlular acarak atis yonlerini cogaltir ve savunma yogunlugunu arttirir.",
      enDetail: "Opens additional barrels around the core, multiplying fire angles and defense density."
    },
    {
      sprite: "up3s",
      trTitle: "Yetenek / E.K.-I/II/III",
      enTitle: "Ability / E.K.-I/II/III",
      trDesc: "Enerji kalkani gelisimi.",
      enDesc: "Energy barrier progression.",
      trDetail: "Kalkan etkinlik suresi artar; son seviyede kalkan capi genisler ve temas guvenligi artar.",
      enDetail: "Extends barrier uptime; final tier expands barrier radius for safer close defense."
    },
    {
      sprite: "upLaserTurret",
      trTitle: "Yetenek / Taret-I/II/III",
      enTitle: "Ability / Turret-I/II/III",
      trDesc: "Otomatik delici ates destegi.",
      enDesc: "Automatic piercing fire support.",
      trDetail: "Kule cevresinde otomatik taretler olusur; seviye arttikca atis yogunlugu ve etkinligi artar.",
      enDetail: "Spawns auto turrets around the core; higher tiers increase fire intensity and effectiveness."
    },
    {
      sprite: "upSaber1",
      trTitle: "Yetenek / Saber-I/II/III",
      enTitle: "Ability / Saber-I/II/III",
      trDesc: "Donen yakin savunma bicaklari.",
      enDesc: "Rotating close-defense blades.",
      trDetail: "Kule etrafinda donen saberler yakina giren dusmanlari keserek temas oncesi temizler.",
      enDetail: "Orbiting sabers cut down close enemies before they can touch the core."
    },
    {
      sprite: "upDroneGun1",
      trTitle: "Yetenek / DG-I/II/III",
      enTitle: "Ability / DG-I/II/III",
      trDesc: "Kose drone taret gelisimi.",
      enDesc: "Corner drone turret progression.",
      trDetail: "Sabit kose drone taretleri kurar. Seviye arttikca ates gucu ve kapsama etkisi artar.",
      enDetail: "Deploys fixed corner drone turrets. Higher tiers improve firepower and coverage impact."
    }
  ]

  const rows = []
  infoDefs.forEach((def, idx) => {
    const yBase = idx * (cardH + cardGap)
    const card = scrollClip.add([
      k.rect(contentW, cardH),
      k.pos(0, yBase),
      k.anchor("topleft"),
      k.area(),
      k.color(10, 12, 14),
      k.opacity(0.28),
      k.z(0.1)
    ])

    const native = NATIVE[def.sprite]
    const iconScale = iconTarget / Math.max(1, Math.max(native.w, native.h))
    const icon = scrollClip.add([
      k.sprite(def.sprite),
      k.pos(iconLocalX, yBase + cardH * 0.5),
      k.anchor("center"),
      k.scale(iconScale),
      k.z(0.3)
    ])

    const title = scrollClip.add([
      k.text(t(def.trTitle, def.enTitle), {
        size: titleSize,
        width: textW,
        lineSpacing: 2
      }),
      k.pos(textLocalX, yBase + titleYInset),
      k.anchor("topleft"),
      k.color(208, 246, 198),
      k.z(0.4)
    ])

    const desc = scrollClip.add([
      k.text(t(def.trDesc, def.enDesc), {
        size: descSize,
        width: textW,
        lineSpacing: 2
      }),
      k.pos(textLocalX, yBase + descYInset),
      k.anchor("topleft"),
      k.color(170, 206, 174),
      k.z(0.4)
    ])

    card.onHover(() => {
      if (detailOpen) {
        return
      }
      card.color = k.rgb(16, 20, 24)
      card.opacity = 0.42
    })
    card.onHoverEnd(() => {
      if (detailOpen) {
        return
      }
      card.color = k.rgb(10, 12, 14)
      card.opacity = 0.28
    })

    rows.push({ yBase, card, icon, title, desc, def })
  })

  const contentH = infoDefs.length * cardH + Math.max(0, infoDefs.length - 1) * cardGap
  const maxScroll = Math.max(0, contentH - viewH)
  let scrollOffset = 0
  let scrollTarget = 0
  let scrollVelocity = 0

  const setScroll = (next) => {
    scrollTarget = clamp(next, 0, maxScroll)
  }

  const trackW = 6
  const trackX = viewX + contentW + 8
  k.add([
    k.rect(trackW, viewH),
    k.pos(trackX, viewY),
    k.anchor("topleft"),
    k.color(38, 42, 50),
    k.opacity(0.72),
    k.z(12.2)
  ])

  const minThumbH = 30
  const thumbH = maxScroll > 0 ? Math.max(minThumbH, (viewH * viewH) / contentH) : viewH
  const scrollThumb = k.add([
    k.rect(trackW + 4, thumbH),
    k.pos(trackX - 2, viewY),
    k.anchor("topleft"),
    k.color(184, 198, 214),
    k.opacity(0.92),
    k.z(12.3)
  ])

  const updateScrollThumb = () => {
    if (maxScroll <= 0) {
      scrollThumb.pos.y = viewY
      return
    }
    const travel = viewH - thumbH
    const ratio = clamp(scrollOffset / maxScroll, 0, 1)
    scrollThumb.pos.y = viewY + travel * ratio
  }

  const applyScroll = () => {
    const viewBottom = viewH
    for (const row of rows) {
      const y = row.yBase - scrollOffset
      row.card.pos = k.vec2(0, y)
      row.icon.pos = k.vec2(iconLocalX, y + cardH * 0.5)
      row.title.pos = k.vec2(textLocalX, y + titleYInset)
      row.desc.pos = k.vec2(textLocalX, y + descYInset)

      const visible = y + cardH >= -cardH && y <= viewBottom + cardH
      row.card.opacity = visible ? 0.28 : 0
      row.icon.opacity = visible ? 1 : 0
      row.title.opacity = visible ? 1 : 0
      row.desc.opacity = visible ? 1 : 0
    }

    updateScrollThumb()
  }

  applyScroll()

  let suppressCardClickUntil = 0
  let detailNodes = []

  const clearDetailNodes = () => {
    for (const node of detailNodes) {
      node.destroy()
    }
    detailNodes = []
  }

  closeDetail = () => {
    if (!detailOpen) {
      return false
    }
    detailOpen = false
    clearDetailNodes()
    return true
  }

  const openDetail = (def) => {
    clearDetailNodes()
    detailOpen = true

    const cardW = contentW * 0.92
    const cardHDetail = viewH * 0.92
    const cardX = viewX + (contentW - cardW) * 0.5
    const cardY = viewY + (viewH - cardHDetail) * 0.5

    const shade = k.add([
      k.rect(contentW, viewH),
      k.pos(viewX, viewY),
      k.anchor("topleft"),
      k.color(6, 9, 12),
      k.opacity(0.92),
      k.area(),
      k.z(12.6)
    ])

    const panelShadow = k.add([
      k.rect(cardW, cardHDetail),
      k.pos(cardX + 2, cardY + 3),
      k.anchor("topleft"),
      k.color(0, 0, 0),
      k.opacity(0.34),
      k.z(12.62)
    ])

    const panel = k.add([
      k.rect(cardW, cardHDetail),
      k.pos(cardX, cardY),
      k.anchor("topleft"),
      k.color(12, 16, 20),
      k.opacity(0.96),
      k.z(12.64)
    ])

    const native = NATIVE[def.sprite]
    const iconSize = clamp(cardW * 0.24, 58, 92)
    const iconScale = iconSize / Math.max(1, Math.max(native.w, native.h))
    const icon = k.add([
      k.sprite(def.sprite),
      k.pos(cardX + cardW * 0.5, cardY + cardHDetail * 0.16),
      k.anchor("center"),
      k.scale(iconScale),
      k.z(12.66)
    ])

    const title = k.add([
      k.text(t(def.trTitle, def.enTitle), {
        size: clamp(Math.round(cardW * 0.062), 13, 18),
        width: cardW * 0.86,
        align: "center",
        lineSpacing: 2
      }),
      k.pos(cardX + cardW * 0.5, cardY + cardHDetail * 0.3),
      k.anchor("center"),
      k.color(210, 246, 200),
      k.z(12.67)
    ])

    const summary = k.add([
      k.text(t(def.trDesc, def.enDesc), {
        size: clamp(Math.round(cardW * 0.044), 10, 13),
        width: cardW * 0.86,
        align: "center",
        lineSpacing: 2
      }),
      k.pos(cardX + cardW * 0.5, cardY + cardHDetail * 0.43),
      k.anchor("center"),
      k.color(174, 214, 182),
      k.z(12.68)
    ])

    const detailText = k.add([
      k.text(t(def.trDetail, def.enDetail), {
        size: clamp(Math.round(cardW * 0.042), 10, 12),
        width: cardW * 0.84,
        align: "left",
        lineSpacing: 3
      }),
      k.pos(cardX + cardW * 0.08, cardY + cardHDetail * 0.54),
      k.anchor("topleft"),
      k.color(192, 216, 198),
      k.z(12.69)
    ])

    const backSize = 34
    const backX = cardX + backSize * 0.85
    const backY = cardY + backSize * 0.85

    const backShadow = k.add([
      k.rect(backSize, backSize),
      k.pos(backX + 2, backY + 3),
      k.anchor("center"),
      k.color(0, 0, 0),
      k.opacity(0.34),
      k.z(12.7)
    ])

    const backBtn = k.add([
      k.rect(backSize, backSize),
      k.pos(backX, backY),
      k.anchor("center"),
      k.color(34, 42, 52),
      k.opacity(0.96),
      k.z(12.72)
    ])

    const backLabel = k.add([
      k.text("<", {
        size: 20
      }),
      k.pos(backX, backY - 1),
      k.anchor("center"),
      k.color(232, 242, 252),
      k.z(12.73)
    ])

    const backHit = k.add([
      k.rect(backSize, backSize),
      k.pos(backX, backY),
      k.anchor("center"),
      k.opacity(0),
      k.area(),
      k.z(12.74)
    ])

    backHit.onHover(() => {
      backBtn.color = k.rgb(48, 58, 72)
      backLabel.color = k.rgb(242, 248, 255)
    })
    backHit.onHoverEnd(() => {
      backBtn.color = k.rgb(34, 42, 52)
      backLabel.color = k.rgb(232, 242, 252)
    })
    backHit.onClick(() => {
      sfxUnlocked = true
      playSfx("click", {
        volume: 0.34,
        speed: 1
      })
      closeDetail()
    })

    detailNodes = [
      shade,
      panelShadow,
      panel,
      icon,
      title,
      summary,
      detailText,
      backShadow,
      backBtn,
      backLabel,
      backHit
    ]
  }

  for (const row of rows) {
    row.card.onClick(() => {
      if (detailOpen || k.time() < suppressCardClickUntil) {
        return
      }
      sfxUnlocked = true
      playSfx("click", {
        volume: 0.3,
        speed: 1
      })
      openDetail(row.def)
    })
  }

  const scrollStep = cardH * 0.86
  const upBtn = k.add([
    k.rect(controlsW, 28),
    k.pos(trackX - 8, viewY - 32),
    k.anchor("topleft"),
    k.color(30, 34, 40),
    k.opacity(0.96),
    k.area(),
    k.z(12.4)
  ])
  const upLabel = k.add([
    k.text("^", { size: 14 }),
    k.pos(upBtn.pos.x + controlsW * 0.5, upBtn.pos.y + 14),
    k.anchor("center"),
    k.color(228, 236, 246),
    k.z(12.5)
  ])
  upBtn.onClick(() => {
    if (detailOpen) {
      return
    }
    scrollVelocity = 0
    setScroll(scrollTarget - scrollStep)
  })
  upBtn.onHover(() => {
    upBtn.color = k.rgb(44, 50, 60)
  })
  upBtn.onHoverEnd(() => {
    upBtn.color = k.rgb(30, 34, 40)
  })

  const downBtn = k.add([
    k.rect(controlsW, 28),
    k.pos(trackX - 8, viewY + viewH + 4),
    k.anchor("topleft"),
    k.color(30, 34, 40),
    k.opacity(0.96),
    k.area(),
    k.z(12.4)
  ])
  const downLabel = k.add([
    k.text("v", { size: 14 }),
    k.pos(downBtn.pos.x + controlsW * 0.5, downBtn.pos.y + 14),
    k.anchor("center"),
    k.color(228, 236, 246),
    k.z(12.5)
  ])
  downBtn.onClick(() => {
    if (detailOpen) {
      return
    }
    scrollVelocity = 0
    setScroll(scrollTarget + scrollStep)
  })
  downBtn.onHover(() => {
    downBtn.color = k.rgb(44, 50, 60)
  })
  downBtn.onHoverEnd(() => {
    downBtn.color = k.rgb(30, 34, 40)
  })

  const inScrollArea = (pos) =>
    pos.x >= viewX && pos.x <= viewX + contentW && pos.y >= viewY && pos.y <= viewY + viewH

  k.onScroll((delta) => {
    if (detailOpen) {
      return
    }
    const pos = k.mousePos()
    if (!inScrollArea(pos)) {
      return
    }
    scrollVelocity = 0
    setScroll(scrollTarget + delta.y * 0.55)
  })

  let dragging = false
  let lastDragY = 0
  let lastDragDelta = 0

  k.onMouseDown(() => {
    if (detailOpen) {
      return
    }
    const pos = k.mousePos()
    if (!inScrollArea(pos)) {
      return
    }
    dragging = true
    scrollVelocity = 0
    lastDragDelta = 0
    lastDragY = pos.y
  })

  k.onMouseRelease(() => {
    if (detailOpen) {
      return
    }
    if (dragging) {
      scrollVelocity = -lastDragDelta * 19
      if (Math.abs(lastDragDelta) > 0.4) {
        suppressCardClickUntil = k.time() + 0.14
      }
    }
    dragging = false
  })

  k.onMouseMove((pos) => {
    if (detailOpen) {
      return
    }
    if (!dragging) {
      return
    }
    const delta = pos.y - lastDragY
    if (Math.abs(delta) < 0.1) {
      return
    }
    setScroll(scrollTarget - delta)
    scrollOffset = scrollTarget
    lastDragDelta = delta
    lastDragY = pos.y
  })

  k.onKeyDown("up", () => {
    if (detailOpen) {
      return
    }
    scrollVelocity = 0
    setScroll(scrollTarget - 420 * k.dt())
  })

  k.onKeyDown("down", () => {
    if (detailOpen) {
      return
    }
    scrollVelocity = 0
    setScroll(scrollTarget + 420 * k.dt())
  })

  k.onUpdate(() => {
    if (detailOpen) {
      return
    }
    const dt = k.dt()

    if (!dragging && Math.abs(scrollVelocity) > 0.5) {
      setScroll(scrollTarget + scrollVelocity * dt)
      scrollVelocity *= Math.pow(0.0008, dt)
      if (scrollTarget <= 0 || scrollTarget >= maxScroll) {
        scrollVelocity = 0
      }
    }

    const ease = dragging ? 1 : clamp(dt * 14, 0, 1)
    scrollOffset += (scrollTarget - scrollOffset) * ease
    if (Math.abs(scrollTarget - scrollOffset) < 0.05) {
      scrollOffset = scrollTarget
    }

    applyScroll()
  })
})

k.scene("upgrades", () => {
  if (detachArenaPointerListeners) {
    detachArenaPointerListeners()
    detachArenaPointerListeners = null
  }

  sceneRestart = null
  sceneGoHome = null
  sceneRevive = null
  sceneTripleCoins = null
  sceneBackHandler = () => {
    k.go("menu")
    return true
  }

  const w = k.width()
  const h = k.height()

  hud.classList.add("hidden")
  hideOverlay()

  const bgScale = Math.max(w / backgroundNativeSize.w, h / backgroundNativeSize.h)
  k.add([
    k.sprite("background"),
    k.pos(w * 0.5, h * 0.5),
    k.anchor("center"),
    k.scale(bgScale),
    k.z(-20)
  ])

  k.add([
    k.rect(w, h),
    k.pos(0, 0),
    k.color(6, 10, 8),
    k.opacity(0.62),
    k.z(-19)
  ])

  const titleSprite = currentLanguage === "en" ? "menuUpgradeEn" : "menuUpgrade"
  const titleNative = currentLanguage === "en" ? NATIVE.menuUpgradeEn : NATIVE.menuUpgrade
  const titleW = Math.min(w * 0.62, 280)
  const titleScale = titleW / titleNative.w
  const titleY = Math.max(56, h * 0.11)
  k.add([
    k.sprite(titleSprite),
    k.pos(w * 0.5 + 2, titleY + 3),
    k.anchor("center"),
    k.scale(titleScale),
    k.color(0, 0, 0),
    k.opacity(0.32),
    k.z(10)
  ])
  k.add([
    k.sprite(titleSprite),
    k.pos(w * 0.5, titleY),
    k.anchor("center"),
    k.scale(titleScale),
    k.z(11)
  ])

  const totalCoinIconW = clamp(w * 0.08, 32, 46)
  const totalCoinScale = totalCoinIconW / NATIVE.coinUi.w
  const totalCoinY = titleY + Math.max(34, titleNative.h * titleScale * 0.2)
  const totalCoinIconX = w * 0.5 - totalCoinIconW * 0.62
  k.add([
    k.text(t("TOPLAM COIN", "TOTAL COINS"), {
      size: 11
    }),
    k.pos(w * 0.5, totalCoinY - totalCoinIconW * 0.84),
    k.anchor("center"),
    k.color(178, 190, 202),
    k.z(12)
  ])
  k.add([
    k.sprite("coinUi"),
    k.pos(totalCoinIconX, totalCoinY),
    k.anchor("center"),
    k.scale(totalCoinScale),
    k.z(12.1)
  ])

  const totalCoinText = k.add([
    k.text(String(endlessCoins), {
      size: 20
    }),
    k.pos(totalCoinIconX + totalCoinIconW * 0.74, totalCoinY),
    k.anchor("left"),
    k.color(236, 255, 184),
    k.z(12.1)
  ])

  const panelTargetW = Math.min(w * 0.92, 540)
  const panelLayout = getMenuSpriteLayout("terminal", NATIVE.terminal, panelTargetW)
  const panelCenter = k.vec2(w * 0.5, h * 0.54)
  const panelLeft = panelCenter.x - panelLayout.visibleW * 0.5
  const panelTop = panelCenter.y - panelLayout.visibleH * 0.5

  k.add([
    k.sprite("terminal"),
    k.pos(panelCenter.x + panelLayout.offsetX + 2, panelCenter.y + panelLayout.offsetY + 3),
    k.anchor("center"),
    k.scale(panelLayout.scale),
    k.color(0, 0, 0),
    k.opacity(0.34),
    k.z(15)
  ])

  k.add([
    k.sprite("terminal"),
    k.pos(panelCenter.x + panelLayout.offsetX, panelCenter.y + panelLayout.offsetY),
    k.anchor("center"),
    k.scale(panelLayout.scale),
    k.z(16)
  ])

  k.add([
    k.text(t("YUKSELTME TERMINALI", "UPGRADE TERMINAL"), {
      size: clamp(Math.round(panelLayout.visibleW * 0.036), 14, 19)
    }),
    k.pos(panelCenter.x, panelTop + panelLayout.visibleH * 0.13),
    k.anchor("center"),
    k.color(232, 240, 248),
    k.z(17)
  ])

  const innerX = panelLeft + panelLayout.visibleW * 0.145
  const innerY = panelTop + panelLayout.visibleH * 0.22
  const innerW = panelLayout.visibleW * 0.71
  const innerH = panelLayout.visibleH * 0.58

  k.add([
    k.rect(innerW, innerH),
    k.pos(innerX, innerY),
    k.anchor("topleft"),
    k.color(10, 12, 15),
    k.opacity(0.74),
    k.z(16.5)
  ])

  const statDefs = [
    { id: "spread", icon: "up2x", tr: "Mermi Sayisi", en: "Bullet Count" },
    { id: "boost", icon: "platinumChip", tr: "Boost Seviyesi", en: "Boost Level" },
    { id: "shield", icon: "up3s", tr: "Kalkan", en: "Shield" },
    { id: "auto", icon: "upLaserTurret", tr: "Auto Turret", en: "Auto Turret" },
    { id: "saber", icon: "upSaber1", tr: "Saber Drone", en: "Saber Drone" },
    { id: "dronegun", icon: "upDroneGun1", tr: "Kose Drone", en: "Corner Drone" }
  ]

  let selectedIndex = 0
  const iconY = innerY + innerH * 0.26
  const iconTargetW = Math.min(innerW * 0.34, innerH * 0.32)

  const iconNodes = statDefs.map((def) => {
    const native = NATIVE[def.icon]
    const scale = iconTargetW / Math.max(1, Math.max(native.w, native.h))
    return k.add([
      k.sprite(def.icon),
      k.pos(panelCenter.x, iconY),
      k.anchor("center"),
      k.scale(scale),
      k.opacity(0),
      k.z(17.2)
    ])
  })

  const nameText = k.add([
    k.text("", {
      size: clamp(Math.round(innerW * 0.065), 14, 20)
    }),
    k.pos(panelCenter.x, innerY + innerH * 0.53),
    k.anchor("center"),
    k.color(228, 238, 246),
    k.z(17.3)
  ])

  const levelText = k.add([
    k.text("", { size: 18 }),
    k.pos(panelCenter.x, innerY + innerH * 0.64),
    k.anchor("center"),
    k.color(210, 220, 230),
    k.z(17.3)
  ])

  const multText = k.add([
    k.text("", { size: 13 }),
    k.pos(panelCenter.x, innerY + innerH * 0.72),
    k.anchor("center"),
    k.color(182, 194, 208),
    k.z(17.3)
  ])

  const positionText = k.add([
    k.text("", { size: 12 }),
    k.pos(panelCenter.x, innerY + innerH * 0.79),
    k.anchor("center"),
    k.color(152, 166, 182),
    k.z(17.3)
  ])

  const upW = clamp(innerW * 0.2, 74, 98)
  const upScale = upW / NATIVE.upStat.w
  const upX = panelCenter.x
  const upY = innerY + innerH * 0.88
  const upButton = k.add([
    k.sprite("upStat"),
    k.pos(upX, upY),
    k.anchor("center"),
    k.scale(upScale),
    k.z(17.35)
  ])

  const upHit = k.add([
    k.rect(upW * 0.9, upW * 0.9),
    k.pos(upX, upY),
    k.anchor("center"),
    k.opacity(0),
    k.area(),
    k.z(17.4)
  ])

  const costCoinW = clamp(innerW * 0.14, 36, 52)
  const costCoinScale = costCoinW / NATIVE.coinUi.w
  const costX = innerX + innerW - costCoinW * 0.65
  const costY = innerY + innerH * 0.12
  k.add([
    k.text(t("GEREKEN", "REQUIRED"), { size: 10 }),
    k.pos(costX, costY - costCoinW * 0.76),
    k.anchor("center"),
    k.color(170, 182, 196),
    k.z(17.35)
  ])
  k.add([
    k.sprite("coinUi"),
    k.pos(costX, costY),
    k.anchor("center"),
    k.scale(costCoinScale),
    k.z(17.35)
  ])

  const costText = k.add([
    k.text("0", { size: 14 }),
    k.pos(costX, costY + costCoinW * 0.56),
    k.anchor("center"),
    k.color(236, 255, 188),
    k.z(17.35)
  ])

  const arrowW = clamp(innerW * 0.12, 44, 58)
  const arrowH = clamp(innerH * 0.2, 52, 72)
  const arrowY = innerY + innerH * 0.5

  const leftButton = k.add([
    k.rect(arrowW, arrowH),
    k.pos(innerX + arrowW * 0.56, arrowY),
    k.anchor("center"),
    k.color(28, 32, 38),
    k.opacity(0.94),
    k.z(17.3)
  ])
  const leftHit = k.add([
    k.rect(arrowW, arrowH),
    k.pos(leftButton.pos),
    k.anchor("center"),
    k.opacity(0),
    k.area(),
    k.z(17.4)
  ])
  const leftLabel = k.add([
    k.text("<", { size: 32 }),
    k.pos(leftButton.pos),
    k.anchor("center"),
    k.color(224, 232, 242),
    k.z(17.45)
  ])

  const rightButton = k.add([
    k.rect(arrowW, arrowH),
    k.pos(innerX + innerW - arrowW * 0.56, arrowY),
    k.anchor("center"),
    k.color(28, 32, 38),
    k.opacity(0.94),
    k.z(17.3)
  ])
  const rightHit = k.add([
    k.rect(arrowW, arrowH),
    k.pos(rightButton.pos),
    k.anchor("center"),
    k.opacity(0),
    k.area(),
    k.z(17.4)
  ])
  const rightLabel = k.add([
    k.text(">", { size: 32 }),
    k.pos(rightButton.pos),
    k.anchor("center"),
    k.color(224, 232, 242),
    k.z(17.45)
  ])

  const refreshSelected = () => {
    const def = statDefs[selectedIndex]
    const level = getEndlessUpgradeLevel(def.id)
    const previewMultiplier =
      def.id === "boost"
        ? getEndlessBoostMultiplierForLevel(level)
        : 1 + level * (ENDLESS_ABILITY_GROWTH[def.id] ?? 0)
    const cost = getEndlessUpgradeCost(def.id, level)

    iconNodes.forEach((node, idx) => {
      node.opacity = idx === selectedIndex ? 1 : 0
    })

    nameText.text = t(def.tr, def.en)
    levelText.text = `LV ${level}`
    multText.text = `x${previewMultiplier.toFixed(2)}`
    positionText.text = `${selectedIndex + 1}/${statDefs.length}`
    costText.text = String(cost)
    totalCoinText.text = String(endlessCoins)
    costText.color = endlessCoins >= cost ? k.rgb(236, 255, 188) : k.rgb(222, 134, 134)
  }

  const shiftSelection = (step) => {
    selectedIndex = (selectedIndex + step + statDefs.length) % statDefs.length
    playSfx("click", {
      volume: 0.28,
      speed: 1
    })
    refreshSelected()
  }

  const tryUpgradeSelected = () => {
    sfxUnlocked = true
    const def = statDefs[selectedIndex]
    const level = getEndlessUpgradeLevel(def.id)
    const cost = getEndlessUpgradeCost(def.id, level)
    if (!spendEndlessCoins(cost)) {
      playSfx("hitHurt", {
        volume: 0.22,
        speed: 0.94
      })
      refreshSelected()
      return
    }

    setEndlessUpgradeLevel(def.id, level + 1)
    playSfx("powerUp", {
      volume: 0.42,
      speed: 1.04
    })
    refreshSelected()
  }

  const onArrowHover = (button, label, hovering) => {
    button.color = hovering ? k.rgb(44, 50, 60) : k.rgb(28, 32, 38)
    label.color = hovering ? k.rgb(240, 246, 255) : k.rgb(224, 232, 242)
  }

  leftHit.onHover(() => onArrowHover(leftButton, leftLabel, true))
  leftHit.onHoverEnd(() => onArrowHover(leftButton, leftLabel, false))
  leftHit.onClick(() => {
    shiftSelection(-1)
  })

  rightHit.onHover(() => onArrowHover(rightButton, rightLabel, true))
  rightHit.onHoverEnd(() => onArrowHover(rightButton, rightLabel, false))
  rightHit.onClick(() => {
    shiftSelection(1)
  })

  upHit.onHover(() => {
    upButton.scale = k.vec2(upScale * 1.05)
  })
  upHit.onHoverEnd(() => {
    upButton.scale = k.vec2(upScale)
  })
  upHit.onClick(() => {
    tryUpgradeSelected()
  })

  k.onKeyPress("left", () => {
    shiftSelection(-1)
  })
  k.onKeyPress("right", () => {
    shiftSelection(1)
  })
  k.onKeyPress("enter", () => {
    tryUpgradeSelected()
  })

  refreshSelected()

  const cancelTargetW = clamp(Math.min(w, h) * 0.32, 148, 208)
  const cancelLayout = getMenuSpriteLayout("cancel", NATIVE.cancel, cancelTargetW)
  const cancelX = w * 0.5
  const cancelY = Math.min(
    h - cancelLayout.visibleH * 0.44 - 8,
    panelTop + panelLayout.visibleH + cancelLayout.visibleH * 0.95
  )

  k.add([
    k.sprite("cancel"),
    k.pos(cancelX + cancelLayout.offsetX + 2, cancelY + cancelLayout.offsetY + 3),
    k.anchor("center"),
    k.scale(cancelLayout.scale),
    k.color(0, 0, 0),
    k.opacity(0.32),
    k.z(18)
  ])

  const closeBtn = k.add([
    k.sprite("cancel"),
    k.pos(cancelX + cancelLayout.offsetX, cancelY + cancelLayout.offsetY),
    k.anchor("center"),
    k.scale(cancelLayout.scale),
    k.opacity(0.94),
    k.z(18.1)
  ])

  const closeHit = k.add([
    k.rect(cancelLayout.visibleW * 0.9, cancelLayout.visibleH * 0.88),
    k.pos(cancelX, cancelY),
    k.anchor("center"),
    k.opacity(0),
    k.area(),
    k.z(18.2)
  ])

  closeHit.onHover(() => {
    closeBtn.scale = k.vec2(cancelLayout.scale * 1.03)
    closeBtn.opacity = 1
  })
  closeHit.onHoverEnd(() => {
    closeBtn.scale = k.vec2(cancelLayout.scale)
    closeBtn.opacity = 0.94
  })
  closeHit.onClick(() => {
    sfxUnlocked = true
    playSfx("click", {
      volume: 0.38,
      speed: 1
    })
    k.go("menu")
  })
})

k.scene("settings", () => {
  if (detachArenaPointerListeners) {
    detachArenaPointerListeners()
    detachArenaPointerListeners = null
  }

  sceneRestart = null
  sceneGoHome = null
  sceneRevive = null
  sceneTripleCoins = null
  sceneBackHandler = () => {
    k.go("menu")
    return true
  }

  const w = k.width()
  const h = k.height()

  hud.classList.add("hidden")
  hideOverlay()

  const bgScale = Math.max(w / backgroundNativeSize.w, h / backgroundNativeSize.h)
  k.add([
    k.sprite("background"),
    k.pos(w * 0.5, h * 0.5),
    k.anchor("center"),
    k.scale(bgScale),
    k.z(-20)
  ])

  k.add([
    k.rect(w, h),
    k.pos(0, 0),
    k.color(5, 9, 7),
    k.opacity(0.54),
    k.z(-19)
  ])

  const tabWidth = Math.min(w * 0.66, 340)
  const tabScale = tabWidth / NATIVE.menuSettings.w
  const tabY = h * 0.17

  k.add([
    k.sprite("menuSettings"),
    k.pos(w * 0.5 + 3, tabY + 6),
    k.anchor("center"),
    k.scale(tabScale),
    k.color(0, 0, 0),
    k.opacity(0.35),
    k.z(10)
  ])

  k.add([
    k.sprite("menuSettings"),
    k.pos(w * 0.5, tabY),
    k.anchor("center"),
    k.scale(tabScale),
    k.z(12)
  ])

  const panelTargetW = Math.min(w * 0.92, 540)
  const panelLayout = getMenuSpriteLayout("terminal", NATIVE.terminal, panelTargetW)
  const panelCenter = k.vec2(w * 0.5, h * 0.56)
  const panelTop = panelCenter.y - panelLayout.visibleH * 0.5
  const panelLeft = panelCenter.x - panelLayout.visibleW * 0.5

  k.add([
    k.sprite("terminal"),
    k.pos(panelCenter.x + panelLayout.offsetX + 2, panelCenter.y + panelLayout.offsetY + 3),
    k.anchor("center"),
    k.scale(panelLayout.scale),
    k.color(0, 0, 0),
    k.opacity(0.34),
    k.z(15)
  ])

  k.add([
    k.sprite("terminal"),
    k.pos(panelCenter.x + panelLayout.offsetX, panelCenter.y + panelLayout.offsetY),
    k.anchor("center"),
    k.scale(panelLayout.scale),
    k.z(16)
  ])

  k.add([
    k.text(t("SISTEM AYARLARI", "SYSTEM SETTINGS"), {
      size: clamp(Math.round(panelLayout.visibleW * 0.036), 14, 19)
    }),
    k.pos(panelCenter.x, panelTop + panelLayout.visibleH * 0.13),
    k.anchor("center"),
    k.color(232, 240, 248),
    k.z(17)
  ])

  const innerX = panelLeft + panelLayout.visibleW * 0.145
  const innerY = panelTop + panelLayout.visibleH * 0.22
  const innerW = panelLayout.visibleW * 0.71
  const innerH = panelLayout.visibleH * 0.58

  k.add([
    k.rect(innerW, innerH),
    k.pos(innerX, innerY),
    k.anchor("topleft"),
    k.color(10, 12, 15),
    k.opacity(0.74),
    k.z(16.5)
  ])

  const rowW = innerW * 0.84
  const rowsPad = clamp(innerH * 0.09, 8, 18)
  const usableRowsH = Math.max(78, innerH - rowsPad * 2)
  const rowGap = clamp(usableRowsH * 0.08, 8, 16)
  const rowH = (usableRowsH - rowGap * 2) / 3
  const rowsStartY = innerY + (innerH - usableRowsH) * 0.5
  const rowX = panelCenter.x - rowW * 0.5
  const rowTextSize = clamp(Math.round(rowH * 0.42), 16, 23)

  const soundY = rowsStartY

  const soundShadow = k.add([
    k.rect(rowW, rowH),
    k.pos(rowX + 3, soundY + 4),
    k.anchor("topleft"),
    k.color(0, 0, 0),
    k.opacity(0.32),
    k.z(17.1)
  ])

  const soundBtn = k.add([
    k.rect(rowW, rowH),
    k.pos(rowX, soundY),
    k.anchor("topleft"),
    k.area(),
    k.z(18)
  ])

  const soundText = k.add([
    k.text("", {
      size: rowTextSize
    }),
    k.pos(panelCenter.x, soundY + rowH * 0.5),
    k.anchor("center"),
    k.z(19)
  ])

  const updateSoundVisual = () => {
    if (soundEnabled) {
      soundBtn.color = k.rgb(56, 66, 82)
      soundBtn.opacity = 0.95
      soundText.text = t("SES: ACIK", "SOUND: ON")
      soundText.color = k.rgb(228, 238, 248)
    } else {
      soundBtn.color = k.rgb(34, 38, 44)
      soundBtn.opacity = 0.92
      soundText.text = t("SES: KAPALI", "SOUND: OFF")
      soundText.color = k.rgb(188, 198, 212)
    }
  }
  updateSoundVisual()

  const autoY = rowsStartY + rowH + rowGap

  const autoShadow = k.add([
    k.rect(rowW, rowH),
    k.pos(rowX + 3, autoY + 4),
    k.anchor("topleft"),
    k.color(0, 0, 0),
    k.opacity(0.32),
    k.z(17.1)
  ])

  const autoBtn = k.add([
    k.rect(rowW, rowH),
    k.pos(rowX, autoY),
    k.anchor("topleft"),
    k.area(),
    k.z(18)
  ])

  const autoText = k.add([
    k.text("", {
      size: rowTextSize
    }),
    k.pos(panelCenter.x, autoY + rowH * 0.5),
    k.anchor("center"),
    k.z(19)
  ])

  const updateAutoAimVisual = () => {
    if (autoAimEnabled) {
      autoBtn.color = k.rgb(56, 66, 82)
      autoBtn.opacity = 0.95
      autoText.text = t("NISAN: ACIK", "AUTO-AIM: ON")
      autoText.color = k.rgb(228, 238, 248)
    } else {
      autoBtn.color = k.rgb(34, 38, 44)
      autoBtn.opacity = 0.92
      autoText.text = t("NISAN: KAPALI", "AUTO-AIM: OFF")
      autoText.color = k.rgb(188, 198, 212)
    }
  }
  updateAutoAimVisual()

  const langY = rowsStartY + (rowH + rowGap) * 2

  const langShadow = k.add([
    k.rect(rowW, rowH),
    k.pos(rowX + 3, langY + 4),
    k.anchor("topleft"),
    k.color(0, 0, 0),
    k.opacity(0.32),
    k.z(17.1)
  ])

  const langBtn = k.add([
    k.rect(rowW, rowH),
    k.pos(rowX, langY),
    k.anchor("topleft"),
    k.area(),
    k.z(18)
  ])

  const langText = k.add([
    k.text("", {
      size: rowTextSize
    }),
    k.pos(panelCenter.x, langY + rowH * 0.5),
    k.anchor("center"),
    k.z(19)
  ])

  const updateLangVisual = () => {
    if (currentLanguage === "en") {
      langBtn.color = k.rgb(50, 62, 78)
      langBtn.opacity = 0.95
      langText.text = "LANG: ENGLISH"
      langText.color = k.rgb(228, 238, 248)
    } else {
      langBtn.color = k.rgb(50, 62, 78)
      langBtn.opacity = 0.95
      langText.text = "DIL: TURKCE"
      langText.color = k.rgb(228, 238, 248)
    }
  }
  updateLangVisual()

  const setRowHover = (button, label, shadow, hovering) => {
    button.scale = hovering ? k.vec2(1.01) : k.vec2(1)
    shadow.scale = hovering ? k.vec2(1.01) : k.vec2(1)
    label.color = hovering ? k.rgb(240, 246, 255) : k.rgb(228, 238, 248)
  }

  soundBtn.onHover(() => {
    setRowHover(soundBtn, soundText, soundShadow, true)
  })
  soundBtn.onHoverEnd(() => {
    setRowHover(soundBtn, soundText, soundShadow, false)
  })
  soundBtn.onClick(() => {
    sfxUnlocked = true
    soundEnabled = !soundEnabled
    updateSoundVisual()
    if (soundEnabled) {
      playSfx("click", {
        volume: 0.42,
        speed: 1
      })
    }
  })

  autoBtn.onHover(() => {
    setRowHover(autoBtn, autoText, autoShadow, true)
  })
  autoBtn.onHoverEnd(() => {
    setRowHover(autoBtn, autoText, autoShadow, false)
  })
  autoBtn.onClick(() => {
    sfxUnlocked = true
    setAutoAimEnabled(!autoAimEnabled)
    updateAutoAimVisual()
    playSfx("click", {
      volume: 0.36,
      speed: 1
    })
  })

  langBtn.onHover(() => {
    setRowHover(langBtn, langText, langShadow, true)
  })
  langBtn.onHoverEnd(() => {
    setRowHover(langBtn, langText, langShadow, false)
  })
  langBtn.onClick(() => {
    sfxUnlocked = true
    applyLanguage(currentLanguage === "tr" ? "en" : "tr")
    playSfx("click", {
      volume: 0.38,
      speed: 1
    })
    k.go("settings")
  })

  const cancelTargetW = clamp(Math.min(w, h) * 0.32, 148, 208)
  const cancelLayout = getMenuSpriteLayout("cancel", NATIVE.cancel, cancelTargetW)
  const cancelX = w * 0.5
  const cancelY = Math.min(
    h - cancelLayout.visibleH * 0.44 - 8,
    panelTop + panelLayout.visibleH + cancelLayout.visibleH * 0.95
  )

  k.add([
    k.sprite("cancel"),
    k.pos(cancelX + cancelLayout.offsetX + 2, cancelY + cancelLayout.offsetY + 3),
    k.anchor("center"),
    k.scale(cancelLayout.scale),
    k.color(0, 0, 0),
    k.opacity(0.32),
    k.z(18)
  ])

  const closeBtn = k.add([
    k.sprite("cancel"),
    k.pos(cancelX + cancelLayout.offsetX, cancelY + cancelLayout.offsetY),
    k.anchor("center"),
    k.scale(cancelLayout.scale),
    k.opacity(0.94),
    k.z(18.1)
  ])

  const closeHit = k.add([
    k.rect(cancelLayout.visibleW * 0.9, cancelLayout.visibleH * 0.88),
    k.pos(cancelX, cancelY),
    k.anchor("center"),
    k.opacity(0),
    k.area(),
    k.z(18.2)
  ])

  closeHit.onHover(() => {
    closeBtn.scale = k.vec2(cancelLayout.scale * 1.03)
    closeBtn.opacity = 1
  })
  closeHit.onHoverEnd(() => {
    closeBtn.scale = k.vec2(cancelLayout.scale)
    closeBtn.opacity = 0.94
  })
  closeHit.onClick(() => {
    sfxUnlocked = true
    playSfx("click", {
      volume: 0.33,
      speed: 0.98
    })
    k.go("menu")
  })
})

k.scene("arena", (sceneData = {}) => {
  if (detachArenaPointerListeners) {
    detachArenaPointerListeners()
    detachArenaPointerListeners = null
  }

  sceneBackHandler = null
  sceneRestart = null
  sceneRevive = null
  sceneTripleCoins = null
  sceneGoHome = () => {
    hideOverlay()
    overlayAdActionBusy = false
    reviveOfferActive = false
    tripleOfferActive = false
    exitArenaToMenu()
  }
  hideStoryLog()

  const w = k.width()
  const h = k.height()
  const isStoryMode = sceneData?.mode === "story"
  const storyResume = isStoryMode && sceneData?.storyResume === true
  const incomingStoryState =
    isStoryMode && sceneData?.storyState && typeof sceneData.storyState === "object"
      ? sceneData.storyState
      : null
  const storyTotalDays = 10
  const storyTotalEnemyXTarget = storyTotalDays * STORY_DAILY_ENEMYX_TARGET
  const storyWavesPerDay = 10
  const storyWaveDuration = 30
  const storyDayWeight = 0.48
  const storyWaveWeight = 0.78
  const storyDayFadeOutDuration = 0.85
  const storyDayHoldDuration = 1.1
  const storyDayFadeInDuration = 0.85
  const storyIntroFadeOutDuration = 1.15
  const storyIntroHoldDuration = 0.6
  const storyIntroFadeInDuration = 1.15
  const REVIVE_RESTORE_HEALTH = 45
  const REVIVE_GRACE_SECONDS = 2

  let score = 0
  let health = 100
  let elapsed = 0
  let fireTimer = 0
  let gameOver = false
  let formationSpawnTimer = 0
  let formationBreakTimer = 0.65
  let formationWaveIndex = 0
  let formationQueue = []
  let courierSpawnTimer = rand(3.8, 5.4)
  let upgradePickupCount = 0
  let terminalOpen = false
  let pauseMenuOpen = false
  let pauseSettingsOpen = false
  let pauseMenuInputLockUntil = 0
  let terminalObjects = []
  let pauseObjects = []
  let pauseSettingsObjects = []
  let upgradeSpreadTier = 0
  let upgradeGunTier = 0
  let upgradeShieldTier = 0
  let upgradeAutoTier = 0
  let upgradeSaberTier = 0
  let upgradeDroneGunTier = 0
  let droneGunAnchorCorner = Math.floor(Math.random() * 4)
  let weaponLevel = 0
  let bulletDamage = 1
  let bulletSpreadCount = 1
  let barrierTimer = 0
  let barrierCooldownTimer = 0
  let autoTurretFireTimer = 0
  let autoTurretOrbitAngle = rand(0, Math.PI * 2)
  let saberOrbitAngle = rand(0, Math.PI * 2)
  let saberBladeSpin = rand(0, Math.PI * 2)
  let endlessDifficultyElapsed = 0
  let enemy0SpawnFreezeTimer = 0
  let enemy0WaveCleared = false
  let platinumChipCount = 0
  let platinumChipPowerTimer = 0
  let platinumChipTerminalPauseSnapshot = null
  let storyDay = clamp(Math.floor(sceneData?.storyDay ?? 1), 1, storyTotalDays)
  let storyWave = clamp(Math.floor(sceneData?.storyWave ?? 1), 1, storyWavesPerDay)
  let storyWaveIntroTimer = isStoryMode ? 1.05 : 0
  let storyWaveTimer = 0
  let storyWaveAwaitingClear = false
  let storyDayTransitionPhase = "none"
  let storyDayTransitionTimer = 0
  let storyIntroTransitionPhase = isStoryMode && !storyResume ? "fadeOut" : "none"
  let storyIntroTransitionTimer = 0
  let storyEnemyXHitCount = 0
  let storyTotalEnemyXProgress = 0
  let storyAllDaysSuccessful = true
  let storyNeutralChapterPlayed = false
  let storyCutsceneActive = false
  let storyOpeningLogStarted = false
  let storyStateSaveTimer = 0.1
  let reviveUsed = false
  let reviveGraceTimer = 0
  const interstitialStartedAtMs = Date.now()
  let interstitialShownForRun = false
  let endlessRunCoinsEarned = 0
  let tripleRewardClaimed = false
  let overlayAdActionBusy = false
  let reviveOfferActive = false
  let tripleOfferActive = false

  const bullets = []
  const enemies = []
  const pickups = []
  let aliveEnemyCount = 0
  const setNodeScale = (node, x, y = x) => {
    if (!node) {
      return
    }
    if (node.scale && typeof node.scale === "object") {
      node.scale.x = x
      node.scale.y = y
      return
    }
    node.scale = k.vec2(x, y)
  }
  const isEnemyOnScreen = (enemy) => {
    if (!enemy || enemy.dead) {
      return false
    }
    const radius = Math.max(0, Number(enemy.hitRadius) || 0)
    return (
      enemy.pos.x + radius >= 0 &&
      enemy.pos.x - radius <= w &&
      enemy.pos.y + radius >= 0 &&
      enemy.pos.y - radius <= h
    )
  }

  const isEnemyTargetableByAim = (enemy) => {
    if (!isEnemyOnScreen(enemy)) {
      return false
    }
    if (isStoryMode && enemy.kind === "enemyx") {
      return false
    }
    return true
  }

  hud.classList.add("hidden")
  hideOverlay()
  scoreValue.textContent = "0"
  if (scoreWrap) {
    scoreWrap.classList.add("hidden")
  }

  const bgScale = Math.max(w / backgroundNativeSize.w, h / backgroundNativeSize.h)
  k.add([
    k.sprite("background"),
    k.pos(w * 0.5, h * 0.5),
    k.anchor("center"),
    k.scale(bgScale),
    k.z(-20)
  ])

  k.add([
    k.rect(w, h),
    k.pos(0, 0),
    k.color(10, 18, 12),
    k.opacity(0.2),
    k.z(-19)
  ])

  const towerSize = Math.min(w, h) * 0.395
  const towerScale = towerSize / NATIVE.tower.w
  const towerPos = k.vec2(w * LAYOUT.towerXRatio, h * LAYOUT.towerYRatio)

  const tower = k.add([
    k.sprite("tower"),
    k.pos(towerPos),
    k.anchor("center"),
    k.scale(towerScale),
    k.z(10)
  ])

  const pivot = k.vec2(
    tower.pos.x + towerSize * LAYOUT.gunPivotOffsetXRatio,
    tower.pos.y + towerSize * LAYOUT.gunPivotOffsetYRatio
  )
  const towerHitbox = {
    x: tower.pos.x + (TOWER_VIS.minX - NATIVE.tower.w * 0.5) * towerScale,
    y: tower.pos.y + (TOWER_VIS.minY - NATIVE.tower.h * 0.5) * towerScale,
    w: (TOWER_VIS.maxX - TOWER_VIS.minX) * towerScale,
    h: (TOWER_VIS.maxY - TOWER_VIS.minY) * towerScale
  }

  const gunVisibleWidth = towerSize * 0.48
  const gunOpaqueWidth = GUN_VIS.maxX - GUN_VIS.minX
  const gunOpaqueHeight = GUN_VIS.maxY - GUN_VIS.minY
  const gunScale = gunVisibleWidth / gunOpaqueWidth
  const gunCenterAhead = (NATIVE.gun.w * 0.5 - GUN_VIS.pivotX) * gunScale
  const muzzleFromPivot = (GUN_VIS.muzzleX - GUN_VIS.pivotX) * gunScale
  const gunCollisionLength = muzzleFromPivot * 0.96
  const gunCollisionRadius = gunOpaqueHeight * gunScale * 0.22
  const gunGuardLength = gunCollisionLength * 0.28
  const gunGuardRadius = gunCollisionRadius * 0.72
  const muzzleOffsetFromGunCenter = k.vec2(
    (GUN_MUZZLE_CALIB.tipX - GUN_MUZZLE_CALIB.spriteW * 0.5) * gunScale,
    (GUN_MUZZLE_CALIB.tipY - GUN_MUZZLE_CALIB.spriteH * 0.5) * gunScale
  )
  const gunAngleOffsetsByTier = [
    [0],
    [0, Math.PI],
    [0, (Math.PI * 2) / 3, -(Math.PI * 2) / 3],
    [0, (Math.PI * 2) / 5, (Math.PI * 4) / 5, (Math.PI * 6) / 5, (Math.PI * 8) / 5]
  ]

  let baseGunAngle = -Math.PI / 2
  const gunNodes = []
  let activeGunAngleOffsets = gunAngleOffsetsByTier[0]
  let bulletSpreadOffsets = [0]
  const activeGunAngles = []
  const activeGunCenters = []
  const activeGunMuzzles = []
  const activeGunTips = []
  const activeGunGuardStarts = []
  const activeGunDirections = []
  const activeGunPerps = []

  const ensureGunGeometryCache = (required) => {
    while (activeGunAngles.length < required) {
      activeGunAngles.push(0)
      activeGunCenters.push(k.vec2(pivot.x, pivot.y))
      activeGunMuzzles.push(k.vec2(pivot.x, pivot.y))
      activeGunTips.push(k.vec2(pivot.x, pivot.y))
      activeGunGuardStarts.push(k.vec2(pivot.x, pivot.y))
      activeGunDirections.push(k.vec2(0, -1))
      activeGunPerps.push(k.vec2(1, 0))
    }

    activeGunAngles.length = required
    activeGunCenters.length = required
    activeGunMuzzles.length = required
    activeGunTips.length = required
    activeGunGuardStarts.length = required
    activeGunDirections.length = required
    activeGunPerps.length = required
  }

  const rebuildGunGeometryCache = () => {
    const required = activeGunAngleOffsets.length
    ensureGunGeometryCache(required)

    for (let i = 0; i < required; i++) {
      const angle = baseGunAngle + activeGunAngleOffsets[i]
      const cosAngle = Math.cos(angle)
      const sinAngle = Math.sin(angle)
      const center = activeGunCenters[i]
      const muzzle = activeGunMuzzles[i]
      const tip = activeGunTips[i]
      const guardStart = activeGunGuardStarts[i]
      const dir = activeGunDirections[i]
      const perp = activeGunPerps[i]
      const muzzleOffsetX = muzzleOffsetFromGunCenter.x * cosAngle - muzzleOffsetFromGunCenter.y * sinAngle
      const muzzleOffsetY = muzzleOffsetFromGunCenter.x * sinAngle + muzzleOffsetFromGunCenter.y * cosAngle

      activeGunAngles[i] = angle
      dir.x = cosAngle
      dir.y = sinAngle
      perp.x = -sinAngle
      perp.y = cosAngle
      center.x = pivot.x + cosAngle * gunCenterAhead
      center.y = pivot.y + sinAngle * gunCenterAhead
      muzzle.x = center.x + muzzleOffsetX
      muzzle.y = center.y + muzzleOffsetY
      tip.x = pivot.x + cosAngle * gunCollisionLength
      tip.y = pivot.y + sinAngle * gunCollisionLength
      guardStart.x = tip.x - cosAngle * gunGuardLength
      guardStart.y = tip.y - sinAngle * gunGuardLength
    }
  }

  const syncGunNodes = () => {
    const required = activeGunAngleOffsets.length

    while (gunNodes.length < required) {
      gunNodes.push(
        k.add([
          k.sprite("gun"),
          k.pos(pivot),
          k.anchor("center"),
          k.scale(gunScale),
          k.rotate(0),
          k.z(13 + gunNodes.length * 0.01)
        ])
      )
    }

    while (gunNodes.length > required) {
      const old = gunNodes.pop()
      old.destroy()
    }
  }

  syncGunNodes()
  rebuildGunGeometryCache()

  const towerTopPos = k.vec2(
    tower.pos.x + (TOWER_TOP_SIGNAL.x - NATIVE.tower.w * 0.5) * towerScale,
    tower.pos.y + (TOWER_TOP_SIGNAL.y - NATIVE.tower.h * 0.5) * towerScale
  )

  const barrierDiameterPx = 320
  const barrierRadius = barrierDiameterPx * 0.5
  const barrierExpandedRadius = barrierRadius * 1.54
  const barrierRing = k.add([
    k.pos(pivot),
    k.anchor("center"),
    k.z(14.9),
    {
      radius: barrierRadius,
      ringWidth: towerSize * 0.022,
      ringColor: k.rgb(80, 255, 210),
      ringOpacity: 0,
      draw() {
        k.drawCircle({
          pos: k.vec2(0, 0),
          radius: this.radius,
          fill: false,
          opacity: this.ringOpacity,
          outline: {
            width: this.ringWidth,
            color: this.ringColor
          }
        })
      }
    }
  ])

  const enemy0Wave = k.add([
        k.pos(pivot),
        k.anchor("center"),
        k.z(15.9),
        {
          active: false,
          radius: 0,
          opacity: 0,
          speed: Math.max(w, h) * 1.42,
          maxRadius: Math.hypot(w, h) * 0.86,
          draw() {
            if (!this.active || this.opacity <= 0) {
              return
            }

            const width = Math.max(4, towerSize * 0.034)
            k.drawCircle({
              pos: k.vec2(0, 0),
              radius: this.radius,
              fill: false,
              opacity: this.opacity,
              outline: {
                width,
                color: k.rgb(186, 255, 214)
              }
            })

            k.drawCircle({
              pos: k.vec2(0, 0),
              radius: this.radius * 0.82,
              fill: false,
              opacity: this.opacity * 0.44,
              outline: {
                width: Math.max(2, width * 0.56),
                color: k.rgb(132, 255, 234)
              }
            })
          }
        }
      ])

  const autoTurretTargetRange = barrierRadius * 2
  const autoTurretTargetRangeSq = autoTurretTargetRange * autoTurretTargetRange
  const autoDroneSize = towerSize * 0.16
  const autoDroneScale = autoDroneSize / NATIVE.drone.w
  const autoBeamWidth = towerSize * 0.02
  const autoDrones = []

  const droneGunSize = towerSize * 0.45
  const droneGunScale = droneGunSize / NATIVE.drone.w
  const droneGunCornerLongSidePx = 300
  const droneGunCornerShortSidePx = 250
  const droneGunCornerHalfX = droneGunCornerLongSidePx * 0.5
  const droneGunCornerHalfY = droneGunCornerShortSidePx * 0.5
  const droneGunNodes = []

  const saberDroneSize = towerSize * 0.14
  const saberDroneScale = saberDroneSize / NATIVE.drone.w
  const saberBladeSize = towerSize * 0.26
  const saberBladeScale = saberBladeSize / NATIVE.lightsaber.w
  const saberOrbitRadius = towerSize * 0.082
  const getSaberDamage = () => {
    const mult = getWeaponDamageMultiplier() * getEndlessTierMultiplier("saber", upgradeSaberTier, isStoryMode)
    if (upgradeSaberTier <= 0) {
      return 0
    }
    if (upgradeSaberTier === 1) {
      return 1 * mult
    }
    if (upgradeSaberTier === 2) {
      return 3 * mult
    }
    return 5 * mult
  }
  const saberNodes = []
  const saberHitZones = []

  const compactTopUi = IS_MOBILE_FULLSCREEN || w <= 460 || h <= 820
  const pauseButtonTargetW = compactTopUi ? clamp(w * 0.17, 74, 98) : clamp(w * 0.19, 86, 112)
  const pauseButtonRightPad = compactTopUi ? 8 : 12
  const barWidth = compactTopUi ? clamp(w * 0.56, 198, 246) : 260
  const barScale = barWidth / NATIVE.healthBar.w
  const barHeight = NATIVE.healthBar.h * barScale
  const topSafeInset = readCssInsetPx("--safe-top-inset")
  const topUiPad = topSafeInset + (compactTopUi ? 6 : 10)
  const healthInnerXRatio = HEALTH_BAR_FILL_BOUNDS.x / NATIVE.healthBar.w
  const healthInnerYRatio = HEALTH_BAR_FILL_BOUNDS.y / NATIVE.healthBar.h
  const healthInnerWRatio = HEALTH_BAR_FILL_BOUNDS.w / NATIVE.healthBar.w
  const healthInnerHRatio = HEALTH_BAR_FILL_BOUNDS.h / NATIVE.healthBar.h
  const barPos = k.vec2(
    w * 0.5 - barWidth * 0.5,
    topUiPad
  )
  const pausePreviewLayout = getMenuSpriteLayout("pauseIcon", NATIVE.pauseIcon, pauseButtonTargetW)
  const pausePreviewPos = k.vec2(
    w - pausePreviewLayout.visibleW * 0.5 - pauseButtonRightPad,
    Math.max(barPos.y + barHeight * 0.5, pausePreviewLayout.visibleH * 0.5 + topUiPad * 0.6)
  )

  const healthInner = {
    x: barPos.x + barWidth * healthInnerXRatio,
    y: barPos.y + barHeight * healthInnerYRatio,
    w: barWidth * healthInnerWRatio,
    h: barHeight * healthInnerHRatio
  }

  let healthVisualRatio = 1

  const healthFillBack = k.add([
    k.rect(healthInner.w, healthInner.h),
    k.pos(healthInner.x, healthInner.y),
    k.anchor("topleft"),
    k.color(16, 28, 16),
    k.opacity(0.88),
    k.fixed(),
    k.z(89)
  ])

  const healthFillMain = k.add([
    k.rect(healthInner.w, healthInner.h),
    k.pos(healthInner.x, healthInner.y),
    k.anchor("topleft"),
    k.color(82, 255, 72),
    k.opacity(0.82),
    k.fixed(),
    k.z(90)
  ])

  const healthFillGlow = k.add([
    k.rect(healthInner.w, healthInner.h * 0.38),
    k.pos(healthInner.x, healthInner.y + healthInner.h * 0.08),
    k.anchor("topleft"),
    k.color(196, 255, 140),
    k.opacity(0.42),
    k.fixed(),
    k.z(90.5)
  ])

  k.add([
    k.sprite("healthBar"),
    k.pos(barPos),
    k.anchor("topleft"),
    k.scale(barScale),
    k.fixed(),
    k.z(91)
  ])

  const healthText = k.add([
    k.text("100%", {
      size: compactTopUi ? 18 : 20
    }),
    k.pos(w * 0.5, barPos.y + barHeight * 0.56),
    k.anchor("center"),
    k.fixed(),
    k.color(215, 255, 196),
    k.z(92)
  ])
  let lastHealthTextValue = "100%"

  const scoreHudText = k.add([
    k.text(`${t("Skor", "Score")}: 0`, {
      size: compactTopUi ? 14 : 16
    }),
    k.pos(w * 0.5, barPos.y + barHeight + (compactTopUi ? 9 : 11)),
    k.anchor("center"),
    k.color(214, 255, 196),
    k.fixed(),
    k.z(92.05)
  ])

  const coinHudY = barPos.y + barHeight * 0.56
  const coinIconW = compactTopUi ? 28 : 34
  const coinIconX = compactTopUi ? 24 : 42
  const endlessCoinIcon = !isStoryMode
    ? k.add([
        k.sprite("coinUi"),
        k.pos(coinIconX, coinHudY),
        k.anchor("center"),
        k.scale(coinIconW / NATIVE.coinUi.w),
        k.fixed(),
        k.z(92.1)
      ])
    : null

  const endlessCoinText = !isStoryMode
    ? k.add([
        k.text(String(endlessCoins), {
          size: compactTopUi ? 16 : 18
        }),
        k.pos(coinIconX + coinIconW * 0.62, coinHudY),
        k.anchor("left"),
        k.color(236, 255, 188),
        k.fixed(),
        k.z(92.2)
      ])
    : null
  let lastEndlessCoinHudText = !isStoryMode ? String(endlessCoins) : ""

  const storyEnemyXIcon = isStoryMode
    ? k.add([
        k.sprite("enemyX"),
        k.pos(coinIconX, coinHudY),
        k.anchor("center"),
        k.scale(coinIconW / NATIVE.enemyX.w),
        k.fixed(),
        k.z(92.1)
      ])
    : null
  let lastStoryEnemyXHudText = isStoryMode ? String(storyEnemyXHitCount) : ""

  const storyEnemyXText = isStoryMode
    ? k.add([
        k.text(String(storyEnemyXHitCount), {
          size: compactTopUi ? 16 : 18
        }),
        k.pos(coinIconX + coinIconW * 0.62, coinHudY),
        k.anchor("left"),
        k.color(236, 255, 188),
        k.fixed(),
        k.z(92.2)
      ])
    : null

  const chipButtonSize = clamp(w * 0.18, 78, 104)
  const chipButtonScale = chipButtonSize / NATIVE.platinumChip.w
  const chipButtonH = NATIVE.platinumChip.h * chipButtonScale
  const chipButtonPos = k.vec2(
    w - chipButtonSize * 0.5 - 12,
    h - chipButtonH * 0.5 - 14
  )

  const chipButtonShadow = !isStoryMode
    ? k.add([
        k.sprite("platinumChip"),
        k.pos(chipButtonPos.x + 2, chipButtonPos.y + 3),
        k.anchor("center"),
        k.scale(chipButtonScale),
        k.color(0, 0, 0),
        k.opacity(0.34),
        k.fixed(),
        k.z(120)
      ])
    : null

  const chipButtonSprite = !isStoryMode
    ? k.add([
        k.sprite("platinumChip"),
        k.pos(chipButtonPos),
        k.anchor("center"),
        k.scale(chipButtonScale),
        k.opacity(0.46),
        k.fixed(),
        k.z(121)
      ])
    : null

  const chipButtonHit = !isStoryMode
    ? k.add([
        k.rect(chipButtonSize * 0.8, Math.max(50, chipButtonH * 0.72)),
        k.pos(chipButtonPos),
        k.anchor("center"),
        k.opacity(0),
        k.area(),
        k.fixed(),
        k.z(122)
      ])
    : null

  const chipButtonCount = !isStoryMode
    ? k.add([
        k.text(`0/${PLATINUM_CHIP_COST}`, {
          size: 14
        }),
        k.pos(chipButtonPos.x, chipButtonPos.y + chipButtonH * 0.56),
        k.anchor("center"),
        k.color(178, 212, 178),
        k.fixed(),
        k.z(123)
      ])
    : null

  const chipButtonStatus = !isStoryMode
    ? k.add([
        k.text(`x${getPlatinumChipBoostMultiplier(isStoryMode).toFixed(1)}`, {
          size: 13
        }),
        k.pos(chipButtonPos.x, chipButtonPos.y - chipButtonH * 0.56),
        k.anchor("center"),
        k.color(178, 212, 178),
        k.fixed(),
        k.z(123)
      ])
    : null

  const storyStatusText = null
  let lastStoryStatusText = ""

  const storyDayTransitionShade = isStoryMode
    ? k.add([
        k.rect(w, h),
        k.pos(0, 0),
        k.anchor("topleft"),
        k.color(0, 0, 0),
        k.opacity(0),
        k.fixed(),
        k.z(140)
      ])
    : null

  const storyDayTransitionLabel = isStoryMode
    ? k.add([
        k.text("", {
          size: 34
        }),
        k.pos(w * 0.5, h * 0.5),
        k.anchor("center"),
        k.color(186, 255, 188),
        k.opacity(0),
        k.fixed(),
        k.z(141)
      ])
    : null

  const storyDayTransitionSubLabel = isStoryMode
    ? k.add([
        k.text("", {
          size: 18
        }),
        k.pos(w * 0.5, h * 0.5 + 40),
        k.anchor("center"),
        k.color(168, 240, 174),
        k.opacity(0),
        k.fixed(),
        k.z(141)
      ])
    : null

  let pointerActive = false
  let pointerPos = k.vec2(w * 0.5, h * 0.2)
  const joystickAreaTop = h * 0.62
  const joystickRadius = Math.min(w, h) * 0.102
  const joystickAimDistance = Math.min(w, h) * 0.68
  const joystickDeadzone = 0.035
  const joystickDefaultOrigin = k.vec2(
    clamp(w * 0.24, joystickRadius + 16, w - joystickRadius - 16),
    clamp(h * 0.84, joystickAreaTop + joystickRadius + 10, h - joystickRadius - 12)
  )
  let joystickActive = false
  let joystickPointerId = null
  let suppressMouseInputUntil = 0
  let joystickOrigin = k.vec2(joystickDefaultOrigin.x, joystickDefaultOrigin.y)
  let joystickKnobPos = k.vec2(joystickOrigin.x, joystickOrigin.y)

  k.add([
    k.rect(w, h - joystickAreaTop),
    k.pos(0, joystickAreaTop),
    k.anchor("topleft"),
    k.color(10, 22, 14),
    k.opacity(0.08),
    k.fixed(),
    k.z(87)
  ])

  const joystickBase = k.add([
    k.pos(joystickOrigin),
    k.anchor("center"),
    k.fixed(),
    k.z(118),
    {
      radius: joystickRadius,
      opacity: 0,
      draw() {
        if (this.opacity <= 0) {
          return
        }

        k.drawCircle({
          pos: k.vec2(0, 0),
          radius: this.radius,
          color: k.rgb(32, 56, 38),
          opacity: this.opacity * 0.3
        })

        k.drawCircle({
          pos: k.vec2(0, 0),
          radius: this.radius,
          fill: false,
          opacity: this.opacity,
          outline: {
            width: Math.max(2, this.radius * 0.12),
            color: k.rgb(118, 236, 128)
          }
        })
      }
    }
  ])

  const joystickKnob = k.add([
    k.pos(joystickKnobPos),
    k.anchor("center"),
    k.fixed(),
    k.z(119),
    {
      radius: joystickRadius * 0.42,
      opacity: 0,
      draw() {
        if (this.opacity <= 0) {
          return
        }

        k.drawCircle({
          pos: k.vec2(0, 0),
          radius: this.radius,
          color: k.rgb(122, 255, 132),
          opacity: this.opacity * 0.34
        })

        k.drawCircle({
          pos: k.vec2(0, 0),
          radius: this.radius,
          fill: false,
          opacity: this.opacity,
          outline: {
            width: Math.max(2, this.radius * 0.16),
            color: k.rgb(190, 255, 190)
          }
        })
      }
    }
  ])

  const endJoystick = () => {
    joystickActive = false
    joystickPointerId = null
    joystickOrigin = k.vec2(joystickDefaultOrigin.x, joystickDefaultOrigin.y)
    joystickKnobPos = k.vec2(joystickOrigin.x, joystickOrigin.y)
    joystickBase.pos = joystickOrigin
    joystickKnob.pos = joystickKnobPos
    joystickBase.opacity = 0
    joystickKnob.opacity = 0
    pointerActive = false
  }

  const startJoystick = (startPos) => {
    const startX = clamp(startPos.x, joystickRadius + 10, w - joystickRadius - 10)
    const startY = clamp(startPos.y, joystickAreaTop + joystickRadius * 0.9, h - joystickRadius * 0.75)

    joystickActive = true
    joystickOrigin = k.vec2(startX, startY)
    joystickKnobPos = k.vec2(joystickOrigin.x, joystickOrigin.y)
    joystickBase.pos = joystickOrigin
    joystickKnob.pos = joystickKnobPos
    joystickBase.opacity = 0.7
    joystickKnob.opacity = 0.9
    pointerActive = false
  }

  const updateJoystick = (nextPos) => {
    if (!joystickActive) {
      return
    }

    const delta = k.vec2(nextPos.x - joystickOrigin.x, nextPos.y - joystickOrigin.y)
    const len = delta.len()
    const clampedLen = Math.min(len, joystickRadius)
    const norm = len > 0.0001 ? clampedLen / len : 0
    const clamped = k.vec2(delta.x * norm, delta.y * norm)

    joystickKnobPos = joystickOrigin.add(clamped)
    joystickKnob.pos = joystickKnobPos

    const strength = clampedLen / joystickRadius
    const normalizedStrength = clamp((strength - joystickDeadzone) / (1 - joystickDeadzone), 0, 1)
    if (normalizedStrength <= 0 || clampedLen <= 0.0001) {
      pointerActive = false
      return
    }

    const aimDir = k.vec2(clamped.x / clampedLen, clamped.y / clampedLen)
    const response = clamp(Math.pow(normalizedStrength, 0.68) * 1.12, 0, 1)
    const aimDistance = joystickAimDistance * (0.2 + response * 0.8)
    pointerPos = pivot.add(aimDir.scale(aimDistance))
    pointerActive = true
  }

  const isArenaInputBlocked = () =>
    gameOver || terminalOpen || pauseMenuOpen || pauseSettingsOpen || storyCutsceneActive

  const screenToGamePos = (clientX, clientY) => {
    if (!gameCanvas) {
      return null
    }

    const rect = gameCanvas.getBoundingClientRect()
    if (IS_MOBILE_FULLSCREEN) {
      const scaleX = w / rect.width
      const scaleY = h / rect.height
      if (!Number.isFinite(scaleX) || !Number.isFinite(scaleY) || scaleX <= 0 || scaleY <= 0) {
        return null
      }

      const x = (clientX - rect.left) * scaleX
      const y = (clientY - rect.top) * scaleY
      return k.vec2(clamp(x, 0, w), clamp(y, 0, h))
    }

    const scale = Math.min(rect.width / w, rect.height / h)
    if (!Number.isFinite(scale) || scale <= 0) {
      return null
    }

    const renderW = w * scale
    const renderH = h * scale
    const offsetX = (rect.width - renderW) * 0.5
    const offsetY = (rect.height - renderH) * 0.5
    const x = (clientX - rect.left - offsetX) / scale
    const y = (clientY - rect.top - offsetY) / scale

    return k.vec2(clamp(x, 0, w), clamp(y, 0, h))
  }

  const onArenaPointerDown = (event) => {
    if (event.pointerType === "mouse") {
      return
    }
    if (event.isPrimary === false) {
      return
    }
    if (joystickActive) {
      return
    }
    if (isArenaInputBlocked()) {
      return
    }

    const downPos = screenToGamePos(event.clientX, event.clientY)
    if (!downPos || downPos.y < joystickAreaTop) {
      return
    }

    sfxUnlocked = true
    suppressMouseInputUntil = k.time() + 0.45
    joystickPointerId = event.pointerId
    startJoystick(downPos)
    updateJoystick(downPos)

    if (gameCanvas && typeof gameCanvas.setPointerCapture === "function") {
      try {
        gameCanvas.setPointerCapture(event.pointerId)
      } catch {
        // Ignore capture failures.
      }
    }

    event.preventDefault()
  }

  const onArenaPointerMove = (event) => {
    if (!joystickActive || event.pointerId !== joystickPointerId) {
      return
    }

    const movePos = screenToGamePos(event.clientX, event.clientY)
    if (!movePos) {
      return
    }

    updateJoystick(movePos)
    suppressMouseInputUntil = k.time() + 0.25
    event.preventDefault()
  }

  const onArenaPointerUp = (event) => {
    if (!joystickActive || event.pointerId !== joystickPointerId) {
      return
    }

    if (gameCanvas && typeof gameCanvas.releasePointerCapture === "function") {
      try {
        gameCanvas.releasePointerCapture(event.pointerId)
      } catch {
        // Ignore release failures.
      }
    }

    suppressMouseInputUntil = k.time() + 0.22
    endJoystick()
    event.preventDefault()
  }

  if (gameCanvas) {
    gameCanvas.addEventListener("pointerdown", onArenaPointerDown, {
      passive: false
    })
    gameCanvas.addEventListener("pointermove", onArenaPointerMove, {
      passive: false
    })
    gameCanvas.addEventListener("pointerup", onArenaPointerUp, {
      passive: false
    })
    gameCanvas.addEventListener("pointercancel", onArenaPointerUp, {
      passive: false
    })

    detachArenaPointerListeners = () => {
      gameCanvas.removeEventListener("pointerdown", onArenaPointerDown)
      gameCanvas.removeEventListener("pointermove", onArenaPointerMove)
      gameCanvas.removeEventListener("pointerup", onArenaPointerUp)
      gameCanvas.removeEventListener("pointercancel", onArenaPointerUp)
      if (joystickActive) {
        endJoystick()
      }
      joystickPointerId = null
    }
  }

  k.onMouseMove((pos) => {
    if (joystickActive || k.time() < suppressMouseInputUntil) {
      return
    }

    pointerActive = true
    pointerPos = pos
  })

  k.onMouseDown(() => {
    sfxUnlocked = true
    if (joystickActive || k.time() < suppressMouseInputUntil) {
      return
    }

    const downPos = k.mousePos()
    pointerActive = true
    pointerPos = downPos
  })

  k.onMouseRelease(() => {
    if (joystickActive || k.time() < suppressMouseInputUntil) {
      return
    }

    pointerActive = false
  })

  const pauseButtonLayout = pausePreviewLayout
  const pauseBtnPos = k.vec2(
    pausePreviewPos.x,
    pausePreviewPos.y
  )

  const pauseBtnShadow = k.add([
    k.sprite("pauseIcon"),
    k.pos(pauseBtnPos.x + pauseButtonLayout.offsetX + 2, pauseBtnPos.y + pauseButtonLayout.offsetY + 3),
    k.anchor("center"),
    k.scale(pauseButtonLayout.scale),
    k.color(0, 0, 0),
    k.opacity(0.34),
    k.fixed(),
    k.z(120)
  ])

  const pauseBtnSprite = k.add([
    k.sprite("pauseIcon"),
    k.pos(pauseBtnPos.x + pauseButtonLayout.offsetX, pauseBtnPos.y + pauseButtonLayout.offsetY),
    k.anchor("center"),
    k.scale(pauseButtonLayout.scale),
    k.fixed(),
    k.z(121)
  ])

  const pauseBtnHit = k.add([
    k.rect(pauseButtonLayout.visibleW, Math.max(56, pauseButtonLayout.visibleH * 0.78)),
    k.pos(pauseBtnPos),
    k.anchor("center"),
    k.opacity(0),
    k.area(),
    k.fixed(),
    k.z(122)
  ])

  const closePauseMenu = () => {
    pauseMenuOpen = false
    for (const obj of pauseObjects) {
      obj.destroy()
    }
    pauseObjects = []
  }

  const closePauseSettings = () => {
    pauseSettingsOpen = false
    for (const obj of pauseSettingsObjects) {
      obj.destroy()
    }
    pauseSettingsObjects = []
  }

  const lockPauseMenuInput = (duration = 0.16) => {
    pauseMenuInputLockUntil = k.time() + duration
  }

  const openPauseMenu = () => {
    if (pauseMenuOpen || pauseSettingsOpen || terminalOpen || gameOver || storyCutsceneActive) {
      return
    }

    if (joystickActive) {
      endJoystick()
    }

    pauseMenuOpen = true

    const overlayShade = k.add([
      k.rect(w, h),
      k.pos(0, 0),
      k.color(0, 0, 0),
      k.opacity(0.34),
      k.fixed(),
      k.z(118)
    ])

    const options = [
      {
        sprite: "playIcon",
        native: NATIVE.playIcon,
        onClick: () => {
          playSfx("click", {
            volume: 0.36,
            speed: 1
          })
          closePauseMenu()
        }
      },
      {
        sprite: "settingsIngameIcon",
        native: NATIVE.settingsIngameIcon,
        onClick: () => {
          playSfx("click", {
            volume: 0.36,
            speed: 1
          })
          closePauseMenu()
          openPauseSettings()
        }
      },
      {
        sprite: "homeIcon",
        native: NATIVE.homeIcon,
        onClick: () => {
          playSfx("click", {
            volume: 0.36,
            speed: 1
          })
          closePauseMenu()
          exitArenaToMenu()
        }
      }
    ]

    const targetVisibleW = clamp(w * 0.28, 130, 180)
    const gap = clamp(h * 0.015, 10, 16)
    const layouts = options.map((opt) => ({
      ...opt,
      layout: getMenuSpriteLayout(opt.sprite, opt.native, targetVisibleW)
    }))

    const menuX = w * 0.5
    const totalMenuH =
      layouts.reduce((sum, entry) => sum + entry.layout.visibleH, 0) +
      gap * Math.max(0, layouts.length - 1)
    let yCursor = h * 0.5 - totalMenuH * 0.5
    const created = [overlayShade]

    layouts.forEach((entry, idx) => {
      const centerY = yCursor + entry.layout.visibleH * 0.5
      const shadow = k.add([
        k.sprite(entry.sprite),
        k.pos(
          menuX + entry.layout.offsetX + 3,
          centerY + entry.layout.offsetY + 4
        ),
        k.anchor("center"),
        k.scale(entry.layout.scale),
        k.color(0, 0, 0),
        k.opacity(0),
        k.fixed(),
        k.z(124)
      ])

      const button = k.add([
        k.sprite(entry.sprite),
        k.pos(
          menuX + entry.layout.offsetX,
          centerY + entry.layout.offsetY
        ),
        k.anchor("center"),
        k.scale(entry.layout.scale),
        k.opacity(0),
        k.fixed(),
        k.z(125)
      ])

      const hit = k.add([
        k.rect(entry.layout.visibleW, Math.max(62, entry.layout.visibleH * 0.82)),
        k.pos(menuX, centerY),
        k.anchor("center"),
        k.opacity(0),
        k.area(),
        k.fixed(),
        k.z(132)
      ])

      hit.onHover(() => {
        button.scale = k.vec2(entry.layout.scale * 1.02)
      })
      hit.onHoverEnd(() => {
        button.scale = k.vec2(entry.layout.scale)
      })
      hit.onClick(() => {
        if (k.time() < pauseMenuInputLockUntil) {
          return
        }
        entry.onClick()
      })

      k.wait(idx * 0.05, () => {
        if (!pauseMenuOpen) {
          return
        }
        shadow.opacity = 0.32
        button.opacity = 1
      })

      created.push(shadow, button, hit)
      yCursor += entry.layout.visibleH + gap
    })

    pauseObjects = created
  }

  const openPauseSettings = () => {
    if (pauseSettingsOpen || gameOver || terminalOpen || storyCutsceneActive) {
      return
    }

    if (pauseMenuOpen) {
      closePauseMenu()
    }

    pauseSettingsOpen = true

    const shade = k.add([
      k.rect(w, h),
      k.pos(0, 0),
      k.color(0, 0, 0),
      k.opacity(0.42),
      k.fixed(),
      k.z(134)
    ])

    const panelW = Math.min(w * 0.82, 380)
    const panelH = Math.min(h * 0.56, 380)
    const panelX = w * 0.5 - panelW * 0.5
    const panelY = h * 0.28

    const panelShadow = k.add([
      k.rect(panelW, panelH),
      k.pos(panelX + 4, panelY + 6),
      k.anchor("topleft"),
      k.color(0, 0, 0),
      k.opacity(0.36),
      k.fixed(),
      k.z(135)
    ])

    const panel = k.add([
      k.rect(panelW, panelH),
      k.pos(panelX, panelY),
      k.anchor("topleft"),
      k.color(16, 28, 20),
      k.opacity(0.96),
      k.fixed(),
      k.z(136)
    ])

    const panelInner = k.add([
      k.rect(panelW - 10, panelH - 10),
      k.pos(panelX + 5, panelY + 5),
      k.anchor("topleft"),
      k.color(24, 40, 30),
      k.opacity(0.6),
      k.fixed(),
      k.z(136.2)
    ])

    const titleText = k.add([
      k.text("", {
        size: 22
      }),
      k.pos(w * 0.5, panelY + 34),
      k.anchor("center"),
      k.color(214, 255, 214),
      k.fixed(),
      k.z(137)
    ])

    const soundW = panelW * 0.8
    const soundH = 56
    const soundX = w * 0.5 - soundW * 0.5
    const soundY = panelY + 68

    const soundShadow = k.add([
      k.rect(soundW, soundH),
      k.pos(soundX + 3, soundY + 4),
      k.anchor("topleft"),
      k.color(0, 0, 0),
      k.opacity(0.3),
      k.fixed(),
      k.z(137.2)
    ])

    const soundBtn = k.add([
      k.rect(soundW, soundH),
      k.pos(soundX, soundY),
      k.anchor("topleft"),
      k.area(),
      k.fixed(),
      k.z(138)
    ])

    const soundText = k.add([
      k.text("", {
        size: 20
      }),
      k.pos(w * 0.5, soundY + soundH * 0.5),
      k.anchor("center"),
      k.fixed(),
      k.z(139)
    ])

    const autoW = panelW * 0.8
    const autoH = 52
    const autoX = w * 0.5 - autoW * 0.5
    const autoY = soundY + soundH + 20

    const autoShadow = k.add([
      k.rect(autoW, autoH),
      k.pos(autoX + 3, autoY + 4),
      k.anchor("topleft"),
      k.color(0, 0, 0),
      k.opacity(0.3),
      k.fixed(),
      k.z(137.2)
    ])

    const autoBtn = k.add([
      k.rect(autoW, autoH),
      k.pos(autoX, autoY),
      k.anchor("topleft"),
      k.area(),
      k.fixed(),
      k.z(138)
    ])

    const autoText = k.add([
      k.text("", {
        size: 20
      }),
      k.pos(w * 0.5, autoY + autoH * 0.5),
      k.anchor("center"),
      k.fixed(),
      k.z(139)
    ])

    const langW = panelW * 0.8
    const langH = 52
    const langX = w * 0.5 - langW * 0.5
    const langY = autoY + autoH + 18

    const langShadow = k.add([
      k.rect(langW, langH),
      k.pos(langX + 3, langY + 4),
      k.anchor("topleft"),
      k.color(0, 0, 0),
      k.opacity(0.3),
      k.fixed(),
      k.z(137.2)
    ])

    const langBtn = k.add([
      k.rect(langW, langH),
      k.pos(langX, langY),
      k.anchor("topleft"),
      k.area(),
      k.fixed(),
      k.z(138)
    ])

    const langText = k.add([
      k.text("", {
        size: 20
      }),
      k.pos(w * 0.5, langY + langH * 0.5),
      k.anchor("center"),
      k.fixed(),
      k.z(139)
    ])

    const backW = panelW * 0.54
    const backH = 48
    const backX = w * 0.5 - backW * 0.5
    const backY = panelY + panelH - 62

    const backShadow = k.add([
      k.rect(backW, backH),
      k.pos(backX + 3, backY + 4),
      k.anchor("topleft"),
      k.color(0, 0, 0),
      k.opacity(0.3),
      k.fixed(),
      k.z(137.2)
    ])

    const backBtn = k.add([
      k.rect(backW, backH),
      k.pos(backX, backY),
      k.anchor("topleft"),
      k.color(34, 62, 40),
      k.opacity(0.92),
      k.area(),
      k.fixed(),
      k.z(138)
    ])

    const backText = k.add([
      k.text("", {
        size: 20
      }),
      k.pos(w * 0.5, backY + backH * 0.5),
      k.anchor("center"),
      k.color(212, 248, 212),
      k.fixed(),
      k.z(139)
    ])

    const renderPauseSettingsTexts = () => {
      titleText.text = t("OYUN ICI AYARLAR", "IN-GAME SETTINGS")
      const storyAutoAimLocked = isStoryMode && storyDay < STORY_AUTO_AIM_UNLOCK_DAY

      if (soundEnabled) {
        soundBtn.color = k.rgb(36, 88, 44)
        soundBtn.opacity = 0.95
        soundText.text = t("SES: ACIK", "SOUND: ON")
        soundText.color = k.rgb(212, 255, 210)
      } else {
        soundBtn.color = k.rgb(44, 50, 44)
        soundBtn.opacity = 0.9
        soundText.text = t("SES: KAPALI", "SOUND: OFF")
        soundText.color = k.rgb(186, 208, 188)
      }

      if (storyAutoAimLocked) {
        autoBtn.color = k.rgb(46, 52, 48)
        autoBtn.opacity = 0.84
        autoText.text = t("NISAN: GUN 6", "AUTO-AIM: DAY 6")
        autoText.color = k.rgb(164, 186, 166)
      } else if (autoAimEnabled) {
        autoBtn.color = k.rgb(36, 88, 44)
        autoBtn.opacity = 0.95
        autoText.text = t("NISAN: ACIK", "AUTO-AIM: ON")
        autoText.color = k.rgb(212, 255, 210)
      } else {
        autoBtn.color = k.rgb(44, 50, 44)
        autoBtn.opacity = 0.9
        autoText.text = t("NISAN: KAPALI", "AUTO-AIM: OFF")
        autoText.color = k.rgb(186, 208, 188)
      }

      if (currentLanguage === "en") {
        langBtn.color = k.rgb(38, 82, 56)
        langBtn.opacity = 0.95
        langText.text = "LANG: ENGLISH"
        langText.color = k.rgb(212, 255, 212)
      } else {
        langBtn.color = k.rgb(40, 72, 48)
        langBtn.opacity = 0.95
        langText.text = "DIL: TURKCE"
        langText.color = k.rgb(212, 255, 212)
      }

      backText.text = t("GERI", "BACK")
    }

    renderPauseSettingsTexts()

    soundBtn.onHover(() => {
      soundBtn.scale = k.vec2(1.01)
      soundShadow.scale = k.vec2(1.01)
    })
    soundBtn.onHoverEnd(() => {
      soundBtn.scale = k.vec2(1)
      soundShadow.scale = k.vec2(1)
    })
    soundBtn.onClick(() => {
      sfxUnlocked = true
      soundEnabled = !soundEnabled
      renderPauseSettingsTexts()

      if (soundEnabled) {
        playSfx("click", {
          volume: 0.36,
          speed: 1
        })
      }
    })

    autoBtn.onHover(() => {
      autoBtn.scale = k.vec2(1.01)
      autoShadow.scale = k.vec2(1.01)
    })
    autoBtn.onHoverEnd(() => {
      autoBtn.scale = k.vec2(1)
      autoShadow.scale = k.vec2(1)
    })
    autoBtn.onClick(() => {
      sfxUnlocked = true
      if (isStoryMode && storyDay < STORY_AUTO_AIM_UNLOCK_DAY) {
        playSfx("hitHurt", {
          volume: 0.22,
          speed: 0.96
        })
        return
      }
      setAutoAimEnabled(!autoAimEnabled)
      renderPauseSettingsTexts()
      playSfx("click", {
        volume: 0.36,
        speed: 1
      })
    })

    langBtn.onHover(() => {
      langBtn.scale = k.vec2(1.01)
      langShadow.scale = k.vec2(1.01)
    })
    langBtn.onHoverEnd(() => {
      langBtn.scale = k.vec2(1)
      langShadow.scale = k.vec2(1)
    })
    langBtn.onClick(() => {
      sfxUnlocked = true
      applyLanguage(currentLanguage === "tr" ? "en" : "tr")
      renderPauseSettingsTexts()
      playSfx("click", {
        volume: 0.36,
        speed: 1
      })
    })

    backBtn.onHover(() => {
      backBtn.scale = k.vec2(1.01)
      backShadow.scale = k.vec2(1.01)
    })
    backBtn.onHoverEnd(() => {
      backBtn.scale = k.vec2(1)
      backShadow.scale = k.vec2(1)
    })
    backBtn.onClick(() => {
      sfxUnlocked = true
      playSfx("click", {
        volume: 0.34,
        speed: 1
      })
      returnToPauseMenuFromSettings()
    })

    pauseSettingsObjects = [
      shade,
      panelShadow,
      panel,
      panelInner,
      titleText,
      soundShadow,
      soundBtn,
      soundText,
      autoShadow,
      autoBtn,
      autoText,
      langShadow,
      langBtn,
      langText,
      backShadow,
      backBtn,
      backText
    ]
  }

  const returnToPauseMenuFromSettings = () => {
    if (!pauseSettingsOpen) {
      return false
    }

    closePauseSettings()
    lockPauseMenuInput(0.22)
    k.wait(0.08, () => {
      if (gameOver || terminalOpen || pauseSettingsOpen || pauseMenuOpen) {
        return
      }
      openPauseMenu()
    })
    return true
  }

  pauseBtnHit.onHover(() => {
    pauseBtnSprite.scale = k.vec2(pauseButtonLayout.scale * 1.03)
    pauseBtnShadow.scale = k.vec2(pauseButtonLayout.scale * 1.03)
  })
  pauseBtnHit.onHoverEnd(() => {
    pauseBtnSprite.scale = k.vec2(pauseButtonLayout.scale)
    pauseBtnShadow.scale = k.vec2(pauseButtonLayout.scale)
  })
  pauseBtnHit.onClick(() => {
    sfxUnlocked = true
    if (gameOver || terminalOpen || pauseSettingsOpen) {
      return
    }

    playSfx("click", {
      volume: 0.34,
      speed: 1
    })

    if (pauseMenuOpen) {
      closePauseMenu()
    } else {
      openPauseMenu()
    }
  })

  if (chipButtonHit && chipButtonSprite && chipButtonShadow) {
    chipButtonHit.onHover(() => {
      chipButtonSprite.scale = k.vec2(chipButtonScale * 1.03)
      chipButtonShadow.scale = k.vec2(chipButtonScale * 1.03)
    })
    chipButtonHit.onHoverEnd(() => {
      chipButtonSprite.scale = k.vec2(chipButtonScale)
      chipButtonShadow.scale = k.vec2(chipButtonScale)
    })
    chipButtonHit.onClick(() => {
      sfxUnlocked = true
      const used = activatePlatinumChipPower()
      if (!used) {
        return
      }
    })
  }

  const addTowerHit = (hitPos, sizePx) => {
    playSfx("hitHurt", {
      volume: 0.4,
      speed: rand(0.94, 1.05)
    })

    const impactSize = sizePx * TOWER_HIT_IMPACT_SCALE_FACTOR
    const fxScale = impactSize / NATIVE.towerHit.w
    const fx = k.add([
      k.sprite("towerHit"),
      k.pos(hitPos),
      k.anchor("center"),
      k.scale(fxScale),
      k.opacity(0.95),
      k.z(14),
      {
        life: 0.28
      }
    ])

    fx.onUpdate(() => {
      const dt = k.dt()
      fx.life -= dt
      fx.opacity = Math.max(0, fx.life / 0.28)
      const pop = 1 + (1 - fx.life / 0.28) * 0.7
      fx.scale = k.vec2(fxScale * pop)

      if (fx.life <= 0) {
        fx.destroy()
      }
    })
  }

  const addMuzzle = (spawnPos, angle) => {
    const size = gunVisibleWidth * 0.34
    const baseScale = size / NATIVE.muzzle.w

    const flash = k.add([
      k.sprite("muzzle"),
      k.pos(spawnPos),
      k.anchor("center"),
      k.scale(baseScale),
      k.rotate(angle * (180 / Math.PI)),
      k.opacity(1),
      k.z(18),
      {
        life: 0.1
      }
    ])

    flash.onUpdate(() => {
      const dt = k.dt()
      flash.life -= dt
      flash.opacity = Math.max(0, flash.life / 0.1)
      flash.scale = k.vec2(baseScale * (1 + (1 - flash.life / 0.1) * 0.35))

      if (flash.life <= 0) {
        flash.destroy()
      }
    })
  }

  const addDeath = (deathPos, sizePx) => {
    playSfx("explosion", {
      volume: 0.36,
      speed: rand(0.94, 1.08)
    })

    const targetSize = Math.max(18, sizePx * ENEMY_DEATH_SIZE_FACTOR)
    const fxScale = targetSize / ENEMY_DEATH_FRAME_SIZE
    const death = k.add([
      k.sprite("enemyDeath", { anim: "burst" }),
      k.pos(deathPos),
      k.anchor("center"),
      k.scale(fxScale),
      k.z(17)
    ])

    death.play("burst")
    death.onAnimEnd(() => {
      death.destroy()
    })
  }

  const addTopSignalPulse = () => {
    const baseSize = towerSize * 0.24
    const baseScale = baseSize / NATIVE.towerHit.w
    const pulseDuration = 1.6
    const signal = k.add([
      k.sprite("towerHit"),
      k.pos(towerTopPos),
      k.anchor("center"),
      k.scale(baseScale),
      k.opacity(0),
      k.z(19),
      {
        life: pulseDuration
      }
    ])

    signal.onUpdate(() => {
      const dt = k.dt()
      signal.life -= dt
      const t = 1 - clamp(signal.life / pulseDuration, 0, 1)
      const blink = 0.55 + (Math.sin(t * 26) + 1) * 0.2

      signal.opacity = (1 - t) * blink
      signal.scale = k.vec2(baseScale * (1 + t * 0.55))

      if (signal.life <= 0) {
        signal.destroy()
      }
    })
  }

  const createBullet = () => {
    const speed = 640
    const size = 36
    const scaleValue = size / NATIVE.bullet.w
    for (let gunIndex = 0; gunIndex < activeGunAngles.length; gunIndex++) {
      const gunAngle = activeGunAngles[gunIndex]
      const dir = activeGunDirections[gunIndex]
      const perp = activeGunPerps[gunIndex]
      const muzzlePos = activeGunMuzzles[gunIndex]

      for (const offset of bulletSpreadOffsets) {
        const spawnPos = k.vec2(
          muzzlePos.x + perp.x * offset + dir.x * size * 0.12,
          muzzlePos.y + perp.y * offset + dir.y * size * 0.12
        )
        const bulletDir = k.vec2(dir.x, dir.y)

        const bullet = k.add([
          k.sprite("bullet"),
          k.pos(spawnPos),
          k.anchor("center"),
          k.scale(scaleValue),
          k.rotate(gunAngle * (180 / Math.PI)),
          k.z(16),
          {
            dir: bulletDir,
            speed,
            life: 1.15,
            hitRadius: size * 0.3,
            damage: bulletDamage * getMainWeaponDamageMultiplier(),
            dead: false
          }
        ])

        bullets.push(bullet)
      }

      addMuzzle(muzzlePos, gunAngle)
    }

    fireCornerDroneGuns(speed, size)

    playSfx("laserShoot", {
      volume: 0.3,
      speed: rand(0.95, 1.08)
    })
  }

  const addScore = (value = 1) => {
    const before = score
    score += value
    scoreValue.textContent = String(score)
    scoreHudText.text = `${t("Skor", "Score")}: ${score}`

    const crossedTier = Math.floor(before / SCORE_POWERUP_STEP) !== Math.floor(score / SCORE_POWERUP_STEP)
    if (crossedTier && score > 0) {
      playSfx("powerUp", {
        volume: 0.46,
        speed: rand(0.96, 1.04)
      })
    }
  }

  const updateHealthText = () => {
    const nextValue = `${Math.ceil(health)}%`
    if (nextValue === lastHealthTextValue) {
      return
    }
    lastHealthTextValue = nextValue
    healthText.text = nextValue
  }

  const hasUpgradeChoicesLeft = () =>
    upgradeSpreadTier < 3 ||
    upgradeGunTier < 3 ||
    upgradeShieldTier < 3 ||
    upgradeAutoTier < 3 ||
    upgradeSaberTier < 3 ||
    upgradeDroneGunTier < 3

  const getStoryDifficultyIndex = () => {
    // Periodic-table style scaling: day behaves like "period", wave behaves like "group".
    // Day step is intentionally smaller than wave step so:
    // D2W1 > D1W1 but D2W1 < D1W2.
    const period = storyDay - 1
    const group = storyWave - 1
    return period * storyDayWeight + group * storyWaveWeight
  }

  const updateStoryStatusText = (hintText = "") => {
    if (!storyStatusText) {
      return
    }

    const base = `${t("Gun", "Day")} ${storyDay}/${storyTotalDays}  ${t("Dalga", "Wave")} ${storyWave}/${storyWavesPerDay}`
    const nextText = hintText ? `${base}  |  ${hintText}` : base
    if (nextText === lastStoryStatusText) {
      return
    }
    lastStoryStatusText = nextText
    storyStatusText.text = nextText
  }

  const showStoryWaveBanner = () => {
    if (!isStoryMode) {
      return
    }

    const banner = k.add([
      k.text(`${t("DALGA", "WAVE")} ${storyWave}`, {
        size: 44
      }),
      k.pos(w * 0.5, h * 0.27),
      k.anchor("center"),
      k.color(196, 255, 200),
      k.opacity(0),
      k.fixed(),
      k.z(139),
      {
        life: 1.2
      }
    ])

    banner.onUpdate(() => {
      const dt = k.dt()
      banner.life -= dt
      const ratio = clamp(banner.life / 1.2, 0, 1)
      const fade = ratio > 0.6 ? 1 - (ratio - 0.6) / 0.4 : ratio / 0.6
      banner.opacity = clamp(fade * 0.94, 0, 0.94)
      banner.scale = k.vec2(0.92 + (1 - ratio) * 0.08)

      if (banner.life <= 0) {
        banner.destroy()
      }
    })
  }

  const countAliveEnemies = () => {
    return aliveEnemyCount
  }

  const setStoryDayTransitionVisual = (shadeOpacity, labelOpacity) => {
    if (!storyDayTransitionShade || !storyDayTransitionLabel) {
      return
    }

    storyDayTransitionShade.opacity = shadeOpacity
    storyDayTransitionLabel.opacity = labelOpacity
    if (storyDayTransitionSubLabel) {
      storyDayTransitionSubLabel.opacity =
        storyDayTransitionSubLabel.text && storyDayTransitionSubLabel.text.length > 0
          ? labelOpacity * 0.92
          : 0
    }
  }

  const setStoryDayTransitionTexts = (titleText = "", subtitleText = "") => {
    if (storyDayTransitionLabel) {
      storyDayTransitionLabel.text = titleText
    }
    if (storyDayTransitionSubLabel) {
      storyDayTransitionSubLabel.text = subtitleText
    }
  }

  const startStoryDayTransition = () => {
    if (!isStoryMode) {
      return
    }

    closeGameplayOverlays()
    storyDayTransitionPhase = "fadeOut"
    storyDayTransitionTimer = 0
    storyWaveTimer = 0
    storyWaveAwaitingClear = false
    storyWaveIntroTimer = 0
    formationQueue = []
    formationSpawnTimer = 0
    formationBreakTimer = 0.65
    courierSpawnTimer = rand(3.6, 5)

    setStoryDayTransitionTexts(
      `${t("GUN", "DAY")} ${storyDay}`,
      storyDay === STORY_AUTO_AIM_UNLOCK_DAY
        ? t("NISAN KULLANILABILIR", "AUTO-AIM AVAILABLE")
        : ""
    )

    updateStoryStatusText(t("Yeni gun hazirlaniyor", "Preparing next day"))
  }

  const updateStoryDayTransition = (dt) => {
    if (storyDayTransitionPhase === "none") {
      return false
    }

    storyDayTransitionTimer += dt

    if (storyDayTransitionPhase === "fadeOut") {
      const ratio = clamp(storyDayTransitionTimer / storyDayFadeOutDuration, 0, 1)
      const shadeOpacity = 0.85 * ratio
      const labelOpacity = 0.95 * clamp((ratio - 0.2) / 0.8, 0, 1)
      setStoryDayTransitionVisual(shadeOpacity, labelOpacity)

      if (storyDayTransitionTimer >= storyDayFadeOutDuration) {
        storyDayTransitionPhase = "hold"
        storyDayTransitionTimer = 0
      }

      return true
    }

    if (storyDayTransitionPhase === "hold") {
      setStoryDayTransitionVisual(0.85, 0.95)

      if (storyDayTransitionTimer >= storyDayHoldDuration) {
        storyDayTransitionPhase = "fadeIn"
        storyDayTransitionTimer = 0
      }

      return true
    }

    const ratio = clamp(storyDayTransitionTimer / storyDayFadeInDuration, 0, 1)
    const shadeOpacity = 0.85 * (1 - ratio)
    const labelOpacity = 0.95 * (1 - ratio)
    setStoryDayTransitionVisual(shadeOpacity, labelOpacity)

    if (storyDayTransitionTimer >= storyDayFadeInDuration) {
      storyDayTransitionPhase = "none"
      storyDayTransitionTimer = 0
      setStoryDayTransitionVisual(0, 0)
      setStoryDayTransitionTexts("", "")
      storyWaveIntroTimer = 0.6
      updateStoryStatusText(t("Hazirlaniyor", "Preparing"))
    }

    return true
  }

  const updateStoryIntroTransition = (dt) => {
    if (storyIntroTransitionPhase === "none") {
      return false
    }

    if (!storyDayTransitionShade || !isStoryMode) {
      storyIntroTransitionPhase = "none"
      return false
    }

    storyIntroTransitionTimer += dt

    if (storyIntroTransitionPhase === "fadeOut") {
      const ratio = clamp(storyIntroTransitionTimer / storyIntroFadeOutDuration, 0, 1)
      storyDayTransitionShade.opacity = 0.72 * ratio
      setStoryDayTransitionTexts("Beginning", "")
      if (storyDayTransitionLabel) {
        storyDayTransitionLabel.opacity = 0.95 * clamp((ratio - 0.16) / 0.84, 0, 1)
      }

      if (storyIntroTransitionTimer >= storyIntroFadeOutDuration) {
        storyIntroTransitionPhase = "hold"
        storyIntroTransitionTimer = 0
      }

      return true
    }

    if (storyIntroTransitionPhase === "hold") {
      storyDayTransitionShade.opacity = 0.72
      setStoryDayTransitionTexts("Beginning", "")
      if (storyDayTransitionLabel) {
        storyDayTransitionLabel.opacity = 0.95
      }
      if (storyIntroTransitionTimer >= storyIntroHoldDuration) {
        storyIntroTransitionPhase = "fadeIn"
        storyIntroTransitionTimer = 0
      }
      return true
    }

    const ratio = clamp(storyIntroTransitionTimer / storyIntroFadeInDuration, 0, 1)
    storyDayTransitionShade.opacity = 0.72 * (1 - ratio)
    setStoryDayTransitionTexts("Beginning", "")
    if (storyDayTransitionLabel) {
      storyDayTransitionLabel.opacity = 0.95 * (1 - ratio)
    }

    if (storyIntroTransitionTimer >= storyIntroFadeInDuration) {
      storyIntroTransitionPhase = "none"
      storyIntroTransitionTimer = 0
      setStoryDayTransitionVisual(0, 0)
      setStoryDayTransitionTexts("", "")
      if (!storyOpeningLogStarted) {
        storyOpeningLogStarted = true
        void (async () => {
          await playStoryCutsceneLog(STORY_BEGINNING_LOG_PATH, "Beginning")
          if (gameOver) {
            return
          }
          startStoryDayTransition()
        })()
      }
    }

    return true
  }

  const playStoryCutsceneLog = async (src, caption = "") => {
    if (!isStoryMode || !src) {
      return false
    }

    if (terminalOpen) {
      closeTerminal()
    }
    if (pauseMenuOpen) {
      closePauseMenu()
    }
    if (pauseSettingsOpen) {
      closePauseSettings()
    }

    storyCutsceneActive = true
    let played = false
    try {
      played = await playStoryLog(src, caption)
    } finally {
      storyCutsceneActive = false
      hideStoryLog()
    }

    return played
  }

  const captureStoryDayOutcome = () => {
    const day = storyDay
    const dayEnemyXHits = Math.max(0, Math.floor(storyEnemyXHitCount))
    const daySucceeded = dayEnemyXHits >= STORY_DAILY_ENEMYX_TARGET
    storyTotalEnemyXProgress += dayEnemyXHits
    if (!daySucceeded) {
      storyAllDaysSuccessful = false
    }
    return {
      day,
      dayEnemyXHits,
      daySucceeded
    }
  }

  const resolveStoryFinalLogPath = () => {
    if (storyAllDaysSuccessful) {
      return STORY_FINAL_GOOD_LOG_PATH
    }

    return storyTotalEnemyXProgress >= storyTotalEnemyXTarget * 0.5
      ? STORY_FINAL_PLUS_NEUTRAL_LOG_PATH
      : STORY_FINAL_MINUS_NEUTRAL_LOG_PATH
  }

  const getActiveUpgradeTierTotal = () =>
    upgradeSpreadTier +
    upgradeGunTier +
    upgradeShieldTier +
    upgradeAutoTier * 0.9 +
    upgradeSaberTier * 0.9 +
    upgradeDroneGunTier * 0.9
  const getPowerTier = () => getActiveUpgradeTierTotal()
  const getEndlessActivePowerTier = () => (isStoryMode ? 0 : getPowerTier())
  const getEndlessPowerPressure = () =>
    clamp(
      getEndlessActivePowerTier() * ENDLESS_ACTIVE_POWER_PRESSURE_SCALE,
      0,
      ENDLESS_ACTIVE_POWER_PRESSURE_MAX
    )
  const getEndlessSpawnPowerTier = () =>
    clamp(
      getEndlessActivePowerTier() * ENDLESS_ACTIVE_POWER_SPAWN_SCALE,
      0,
      ENDLESS_ACTIVE_POWER_SPAWN_MAX
    )
  const getEndlessPowerHpMultiplier = () =>
    1 +
    clamp(
      getEndlessActivePowerTier() * ENDLESS_ACTIVE_POWER_HP_SCALE,
      0,
      ENDLESS_ACTIVE_POWER_HP_MAX
    )
  const getUpgradePickupsRequired = () => {
    return UPGRADE_PICKUPS_PER_TERMINAL
  }
  const getEndlessPressureRamp = () => {
    const activeSeconds = Math.max(0, endlessDifficultyElapsed - ENDLESS_PRESSURE_DELAY_SECONDS)
    const earlySeconds = Math.min(activeSeconds, ENDLESS_PRESSURE_EARLY_SECONDS)
    const lateSeconds = Math.max(0, activeSeconds - ENDLESS_PRESSURE_EARLY_SECONDS)
    const earlyPressure =
      (earlySeconds / ENDLESS_PRESSURE_EARLY_SECONDS) * ENDLESS_PRESSURE_EARLY_GAIN
    const latePressure =
      (lateSeconds / 60) * ENDLESS_PRESSURE_LATE_GAIN_PER_MINUTE

    return clamp(earlyPressure + latePressure, 0, ENDLESS_PRESSURE_MAX)
  }
  const getEndlessFatigueRamp = () => {
    const activeSeconds = Math.max(0, endlessDifficultyElapsed - ENDLESS_FATIGUE_DELAY_SECONDS)
    const earlySeconds = Math.min(activeSeconds, ENDLESS_FATIGUE_EARLY_SECONDS)
    const lateSeconds = Math.max(0, activeSeconds - ENDLESS_FATIGUE_EARLY_SECONDS)
    const earlyFatigue = earlySeconds / ENDLESS_FATIGUE_SECONDS_PER_POINT
    const lateFatigue = lateSeconds / ENDLESS_FATIGUE_LATE_SECONDS_PER_POINT

    return clamp(earlyFatigue + lateFatigue, 0, ENDLESS_FATIGUE_MAX)
  }
  const getTimePressure = () =>
    isStoryMode
      ? clamp(0.04 + getStoryDifficultyIndex() * 0.07, 0, 1)
      : getEndlessPressureRamp()
  const getPressure = () =>
    isStoryMode
      ? 1 + getPowerTier() * 0.12 + getTimePressure() * 0.28 + clamp((storyWave - 1) * 0.01, 0, 0.09)
      : 1 + getTimePressure() * ENDLESS_PRESSURE_SPEED_SCALE + getEndlessPowerPressure()
  const getMetalFatigue = () =>
    isStoryMode
      ? clamp(getStoryDifficultyIndex() * 0.05, 0, 0.7)
      : getEndlessFatigueRamp()
  const getBarrierDuration = () => (upgradeShieldTier >= 2 ? 5 : 3)
  const getBarrierDamage = () => {
    const baseDamage = upgradeShieldTier >= 3 ? 7 : 3
    return baseDamage * getEndlessTierMultiplier("shield", upgradeShieldTier, isStoryMode)
  }
  const getCourierDropChance = () => {
    if (!isStoryMode) {
      return clamp(0.62 + getTimePressure() * 0.06, 0.62, 0.78)
    }

    const startEmptyChance = 0.35
    const dayEndEmpty = [0.3, 0.3, 0.25, 0.25, 0.2, 0.2, 0.15, 0.15, 0.1, 0.1]
    const dayIndex = clamp(storyDay - 1, 0, dayEndEmpty.length - 1)
    const waveProgress =
      storyWavesPerDay <= 1 ? 1 : clamp((storyWave - 1) / (storyWavesPerDay - 1), 0, 1)
    const emptyChance =
      startEmptyChance + (dayEndEmpty[dayIndex] - startEmptyChance) * waveProgress

    return clamp(1 - emptyChance, 0, 1)
  }

  const getCourierUpgradeChance = () => {
    if (!isStoryMode) {
      if (!hasUpgradeChoicesLeft()) {
        return 0
      }
      return clamp(0.35 + getTimePressure() * 0.025, 0.35, 0.45)
    }

    const totalStoryWaves = Math.max(1, storyTotalDays * storyWavesPerDay)
    const waveIndex = (storyDay - 1) * storyWavesPerDay + (storyWave - 1)
    const campaignProgress =
      totalStoryWaves <= 1 ? 1 : clamp(waveIndex / (totalStoryWaves - 1), 0, 1)

    // Filled drop starts at regen/upgrade = 55/45 and converges to 50/50 by the last wave.
    return 0.45 + campaignProgress * 0.05
  }

  const getEnemy0SpawnChance = () => {
    if (isStoryMode) {
      return clamp(
        0.005 + getStoryDifficultyIndex() * 0.0016,
        0.005,
        0.026
      )
    }

    return clamp(
      ENEMY0_BASE_SPAWN_CHANCE + getTimePressure() * 0.008 + getEndlessSpawnPowerTier() * 0.002,
      ENEMY0_BASE_SPAWN_CHANCE,
      ENEMY0_MAX_SPAWN_CHANCE
    )
  }

  const getLiveEnemyBudget = () => {
    const mobileBudgetScale = IS_LOW_END_MOBILE_RUNTIME ? 0.82 : 1

    if (isStoryMode) {
      const storyBudget = 20 + Math.floor((storyDay - 1) * 0.8) + Math.floor((storyWave - 1) * 0.2)
      return Math.max(16, Math.floor(Math.min(30, storyBudget) * mobileBudgetScale))
    }

    const endlessBudget = 22 + Math.floor(getTimePressure() * 4.6 + getEndlessSpawnPowerTier() * 1.35)
    return Math.max(18, Math.floor(Math.min(34, endlessBudget) * mobileBudgetScale))
  }

  const canSpawnMoreEnemies = (extraAllowance = 0) => countAliveEnemies() + extraAllowance < getLiveEnemyBudget()

  const triggerEnemy0Wave = () => {
    if (!enemy0Wave) {
      return
    }

    enemy0Wave.active = true
    enemy0Wave.radius = towerSize * 0.16
    enemy0Wave.opacity = 0.96
    enemy0WaveCleared = false

    playSfx("powerUp", {
      volume: 0.58,
      speed: 0.84
    })
    addTopSignalPulse()
  }

  const updateEnemy0Wave = (dt) => {
    if (!enemy0Wave || !enemy0Wave.active) {
      return
    }

    enemy0Wave.radius += enemy0Wave.speed * dt
    enemy0Wave.opacity = Math.max(0.2, enemy0Wave.opacity - dt * 0.14)

    for (let i = enemies.length - 1; i >= 0; i--) {
      const enemy = enemies[i]
      if (enemy.dead) {
        continue
      }

      const hitRadius = enemy0Wave.radius + enemy.hitRadius
      if (distanceSq(enemy.pos, pivot) <= hitRadius * hitRadius) {
        removeEnemy(enemy)
      }
    }

    if (!enemy0WaveCleared && countAliveEnemies() <= 0) {
      enemy0WaveCleared = true
      enemy0SpawnFreezeTimer = Math.max(enemy0SpawnFreezeTimer, ENEMY0_FLOW_STOP_SECONDS)
    }

    if (enemy0Wave.radius >= enemy0Wave.maxRadius) {
      enemy0Wave.active = false
      enemy0Wave.opacity = 0
      if (!enemy0WaveCleared) {
        enemy0WaveCleared = true
        enemy0SpawnFreezeTimer = Math.max(enemy0SpawnFreezeTimer, ENEMY0_FLOW_STOP_SECONDS)
      }
    }
  }

  const getWeaponDamageMultiplier = () => {
    if (isStoryMode || platinumChipPowerTimer <= 0) {
      return 1
    }
    return getPlatinumChipBoostMultiplier(isStoryMode)
  }

  const getMainWeaponDamageMultiplier = () =>
    getWeaponDamageMultiplier() *
    getEndlessTierMultiplier("spread", upgradeSpreadTier, isStoryMode)

  const getDroneGunDamageMultiplier = () =>
    getMainWeaponDamageMultiplier() *
    getEndlessTierMultiplier("dronegun", upgradeDroneGunTier, isStoryMode)

  const getEndlessSpeedMultiplier = (id) => {
    if (isStoryMode) {
      return 1
    }
    const growth = ENDLESS_ABILITY_GROWTH[id] ?? 0
    const level = getEndlessUpgradeLevel(id)
    return Math.max(1, 1 + level * growth)
  }

  const activatePlatinumChipPower = () => {
    if (isStoryMode || gameOver || terminalOpen || pauseMenuOpen || pauseSettingsOpen) {
      return false
    }
    if (platinumChipPowerTimer > 0 || platinumChipCount < PLATINUM_CHIP_COST) {
      return false
    }

    platinumChipCount -= PLATINUM_CHIP_COST
    platinumChipPowerTimer = PLATINUM_CHIP_POWER_DURATION

    playSfx("powerUp", {
      volume: 0.56,
      speed: 0.92
    })

    return true
  }

  const updatePlatinumChipHud = () => {
    if (isStoryMode || !chipButtonSprite || !chipButtonCount || !chipButtonStatus || !chipButtonShadow) {
      return
    }

    const ready = platinumChipCount >= PLATINUM_CHIP_COST && platinumChipPowerTimer <= 0
    const active = platinumChipPowerTimer > 0
    const chipMultiplier = getPlatinumChipBoostMultiplier(isStoryMode)
    const chipMultiplierLabel = `x${chipMultiplier.toFixed(1)}`

    if (active) {
      const pulse = (Math.sin(elapsed * 11) + 1) * 0.5
      chipButtonSprite.opacity = 0.84 + pulse * 0.16
      chipButtonStatus.text = `${chipMultiplierLabel} ${platinumChipPowerTimer.toFixed(1)}s`
      chipButtonStatus.color = k.rgb(222, 255, 164)
      chipButtonCount.color = k.rgb(208, 255, 188)
    } else if (ready) {
      const pulse = (Math.sin(elapsed * 7) + 1) * 0.5
      chipButtonSprite.opacity = 0.74 + pulse * 0.22
      chipButtonStatus.text = t("HAZIR", "READY")
      chipButtonStatus.color = k.rgb(206, 255, 170)
      chipButtonCount.color = k.rgb(204, 255, 176)
    } else {
      chipButtonSprite.opacity = 0.42
      chipButtonStatus.text = chipMultiplierLabel
      chipButtonStatus.color = k.rgb(152, 186, 152)
      chipButtonCount.color = k.rgb(168, 196, 168)
    }

    chipButtonCount.text = `${platinumChipCount}/${PLATINUM_CHIP_COST}`
    chipButtonShadow.opacity = active || ready ? 0.42 : 0.28
  }

  const updateEndlessCoinHud = () => {
    if (isStoryMode || !endlessCoinText) {
      return
    }
    const nextText = String(endlessCoins)
    if (nextText === lastEndlessCoinHudText) {
      return
    }
    lastEndlessCoinHudText = nextText
    endlessCoinText.text = nextText
  }

  const updateStoryEnemyXHud = () => {
    if (!isStoryMode || !storyEnemyXText || !storyEnemyXIcon) {
      return
    }
    const nextText = String(storyEnemyXHitCount)
    if (nextText === lastStoryEnemyXHudText) {
      return
    }
    lastStoryEnemyXHudText = nextText
    storyEnemyXText.text = nextText
  }

  if (isStoryMode) {
    updateStoryStatusText(t("Hazirlaniyor", "Preparing"))
    updateStoryEnemyXHud()
  }

  const refreshWeaponProfile = () => {
    const spreadShots = [1, 2, 3, 5]
    bulletSpreadCount = spreadShots[upgradeSpreadTier]
    const spreadSpacing = 36 * 0.34
    bulletSpreadOffsets = Array.from(
      { length: bulletSpreadCount },
      (_, i) => (i - (bulletSpreadCount - 1) * 0.5) * spreadSpacing
    )
    activeGunAngleOffsets = gunAngleOffsetsByTier[clamp(upgradeGunTier, 0, gunAngleOffsetsByTier.length - 1)]
    weaponLevel = upgradeSpreadTier + upgradeGunTier
    bulletDamage = 1
    syncGunNodes()
    rebuildGunGeometryCache()
  }

  const resetStoryProgressionForNewDay = () => {
    storyEnemyXHitCount = 0
    health = 100
    healthVisualRatio = 1
    updateHealthText()
    updateStoryEnemyXHud()

    upgradeSpreadTier = 0
    upgradeGunTier = 0
    upgradeShieldTier = 0
    upgradeAutoTier = 0
    upgradeSaberTier = 0
    upgradeDroneGunTier = 0
    droneGunAnchorCorner = Math.floor(Math.random() * 4)
    upgradePickupCount = 0

    barrierTimer = 0
    barrierCooldownTimer = 0
    autoTurretFireTimer = 0

    for (let i = bullets.length - 1; i >= 0; i--) {
      const bullet = bullets[i]
      bullet.dead = true
      bullet.destroy()
    }
    bullets.length = 0

    for (let i = pickups.length - 1; i >= 0; i--) {
      const pickup = pickups[i]
      pickup.dead = true
      pickup.destroy()
    }
    pickups.length = 0

    if (terminalOpen) {
      closeTerminal()
    }

    refreshWeaponProfile()
  }

  const removeEnemy = (enemy, options = {}) => {
    const withDeathFx = options.withDeathFx !== false
    const withScore = options.withScore !== false
    const courierDropOnKill = options.courierDropOnKill === true

    if (enemy.dead) {
      return
    }

    enemy.dead = true
    aliveEnemyCount = Math.max(0, aliveEnemyCount - 1)
    const idx = enemies.indexOf(enemy)
    if (idx >= 0) {
      enemies.splice(idx, 1)
    }

    const deathPos = k.vec2(enemy.pos.x, enemy.pos.y)
    const deathSize = enemy.size
    const isCourier = enemy.kind === "courier"

    enemy.destroy()

    if (withDeathFx) {
      addDeath(deathPos, deathSize)
    }
    if (withScore) {
      const scoreGain = getEnemyScoreValue(enemy.kind)
      if (scoreGain > 0) {
        addScore(scoreGain)
      }

      if (!isStoryMode) {
        const coinGain = getEnemyCoinReward(enemy.kind, elapsed)
        if (coinGain > 0) {
          endlessRunCoinsEarned += coinGain
          addEndlessCoins(coinGain)
          updateEndlessCoinHud()
        }
      }
    }
    if (courierDropOnKill && isCourier) {
      if (Math.random() < getCourierDropChance()) {
        createPickup(Math.random() < getCourierUpgradeChance() ? "upgrade" : "regen", deathPos)
        if (!isStoryMode && Math.random() < PLATINUM_CHIP_DROP_CHANCE) {
          createPickup("chip", deathPos.add(k.vec2(rand(-18, 18), rand(-12, 12))))
        }
      }
    }
  }

  const damageEnemy = (enemy, rawDamage, options = {}) => {
    if (!enemy || enemy.dead) {
      return false
    }

    const armor = options.ignoreArmor ? 0 : enemy.metalArmor ?? 0
    const minDamage = options.minDamage ?? 0.35
    const finalDamage = options.ignoreArmor
      ? rawDamage
      : Math.max(minDamage, rawDamage * (1 - armor))

    enemy.hp -= finalDamage

    if (enemy.hp <= 0) {
      const isEnemy0 = enemy.kind === "enemy0"
      removeEnemy(enemy, {
        courierDropOnKill: options.courierDropOnKill === true
      })
      if (isEnemy0) {
        triggerEnemy0Wave()
      }
      return true
    }

    enemy.hitFlash = Math.max(enemy.hitFlash ?? 0, options.hitFlash ?? 0.08)
    return false
  }

  const getAutoTurretConfig = () => {
    if (upgradeAutoTier <= 0) {
      return null
    }

    const baseConfigs = [
      { beamsPerDrone: 1, damage: 3, cooldown: 0.44, droneCount: 1, beamColor: [136, 255, 198] },
      { beamsPerDrone: 2, damage: 4, cooldown: 0.32, droneCount: 2, beamColor: [152, 255, 210] },
      { beamsPerDrone: 4, damage: 5, cooldown: 0.22, droneCount: 4, beamColor: [176, 255, 220] }
    ]

    const base = baseConfigs[upgradeAutoTier - 1]
    const mult = getEndlessTierMultiplier("auto", upgradeAutoTier, isStoryMode)
    const autoSpeedMultiplier = getEndlessSpeedMultiplier("auto")

    return {
      ...base,
      damage: base.damage * mult,
      cooldown: clamp(baseConfigs[0].cooldown / autoSpeedMultiplier, AUTO_TURRET_MIN_COOLDOWN, baseConfigs[0].cooldown)
    }
  }

  const getSaberDroneCount = () => {
    if (upgradeSaberTier <= 0) {
      return 0
    }
    if (upgradeSaberTier === 1) {
      return 1
    }
    if (upgradeSaberTier === 2) {
      return 2
    }
    return 4
  }

  const getSaberBladesPerDrone = () => {
    if (upgradeSaberTier <= 0) {
      return 0
    }
    if (upgradeSaberTier === 1) {
      return 1
    }
    if (upgradeSaberTier === 2) {
      return 2
    }
    return 4
  }

  const getNearestEnemyForPoint = (origin) => {
    let nearestThreat = null
    let nearestThreatDistSq = Number.POSITIVE_INFINITY
    let nearestAny = null
    let nearestAnyDistSq = Number.POSITIVE_INFINITY

    for (const enemy of enemies) {
      if (enemy.dead || !isEnemyTargetableByAim(enemy)) {
        continue
      }

      const dSq = distanceSq(enemy.pos, origin)
      if (enemy.kind !== "courier" && enemy.kind !== "enemy0" && dSq < nearestThreatDistSq) {
        nearestThreatDistSq = dSq
        nearestThreat = enemy
      }
      if (dSq < nearestAnyDistSq) {
        nearestAnyDistSq = dSq
        nearestAny = enemy
      }
    }

    return nearestThreat ?? nearestAny
  }

  const getDroneGunCornerIndices = () => {
    if (upgradeDroneGunTier <= 0) {
      return []
    }

    const anchor = ((Math.floor(droneGunAnchorCorner) % 4) + 4) % 4
    if (upgradeDroneGunTier === 1) {
      return [anchor]
    }
    if (upgradeDroneGunTier === 2) {
      return [anchor, (anchor + 2) % 4]
    }
    return [0, 1, 2, 3]
  }

  const droneGunCornerPositions = [
    k.vec2(pivot.x - droneGunCornerHalfX, pivot.y - droneGunCornerHalfY),
    k.vec2(pivot.x + droneGunCornerHalfX, pivot.y - droneGunCornerHalfY),
    k.vec2(pivot.x + droneGunCornerHalfX, pivot.y + droneGunCornerHalfY),
    k.vec2(pivot.x - droneGunCornerHalfX, pivot.y + droneGunCornerHalfY)
  ]

  const droneGunCornerFacingAngles = [
    -Math.PI * 0.75,
    -Math.PI * 0.25,
    Math.PI * 0.25,
    Math.PI * 0.75
  ]

  const getRayEndPoint = (start, dir, margin = 48) => {
    const ts = []
    if (Math.abs(dir.x) > 0.00001) {
      if (dir.x > 0) {
        ts.push((w + margin - start.x) / dir.x)
      } else {
        ts.push((-margin - start.x) / dir.x)
      }
    }
    if (Math.abs(dir.y) > 0.00001) {
      if (dir.y > 0) {
        ts.push((h + margin - start.y) / dir.y)
      } else {
        ts.push((-margin - start.y) / dir.y)
      }
    }

    const tMax = ts
      .filter((value) => Number.isFinite(value) && value > 0)
      .reduce((minT, value) => Math.min(minT, value), Number.POSITIVE_INFINITY)

    if (!Number.isFinite(tMax)) {
      return start.add(dir.scale(Math.max(w, h)))
    }

    return start.add(dir.scale(tMax))
  }

  const createBeamFx = (from, to, colorRGB, widthPx, duration = 0.12) => {
    const len = distance(from, to)
    if (len < 2) {
      return
    }

    const mid = k.vec2((from.x + to.x) * 0.5, (from.y + to.y) * 0.5)
    const angle = Math.atan2(to.y - from.y, to.x - from.x) * (180 / Math.PI)

    const beam = k.add([
      k.rect(len, widthPx),
      k.pos(mid),
      k.anchor("center"),
      k.rotate(angle),
      k.color(colorRGB[0], colorRGB[1], colorRGB[2]),
      k.opacity(0.86),
      k.z(15.7),
      {
        life: duration
      }
    ])

    beam.onUpdate(() => {
      const dt = k.dt()
      beam.life -= dt
      const ratio = clamp(beam.life / duration, 0, 1)
      beam.opacity = 0.14 + ratio * 0.72

      if (beam.life <= 0) {
        beam.destroy()
      }
    })
  }

  const ensureAutoDrones = (targetCount) => {
    while (autoDrones.length < targetCount) {
      autoDrones.push(
        k.add([
          k.sprite("drone"),
          k.pos(pivot),
          k.anchor("center"),
          k.scale(autoDroneScale),
          k.opacity(0),
          k.z(15.2 + autoDrones.length * 0.01)
        ])
      )
    }

    while (autoDrones.length > targetCount) {
      const old = autoDrones.pop()
      old.destroy()
    }
  }

  const ensureDroneGunNodes = (targetCount) => {
    while (droneGunNodes.length < targetCount) {
      droneGunNodes.push(
        k.add([
          k.sprite("drone"),
          k.pos(pivot),
          k.anchor("center"),
          k.scale(droneGunScale),
          k.opacity(0),
          k.z(15.18 + droneGunNodes.length * 0.01)
        ])
      )
    }

    while (droneGunNodes.length > targetCount) {
      const old = droneGunNodes.pop()
      old.destroy()
    }
  }

  const ensureSaberNodes = () => {
    const targetCount = getSaberDroneCount()
    const bladesPerDrone = getSaberBladesPerDrone()

    while (saberNodes.length < targetCount) {
      const drone = k.add([
        k.sprite("drone"),
        k.pos(pivot),
        k.anchor("center"),
        k.scale(saberDroneScale),
        k.opacity(0),
        k.z(15.22)
      ])

      saberNodes.push({ drone, blades: [] })
    }

    while (saberNodes.length > targetCount) {
      const old = saberNodes.pop()
      old.drone.destroy()
      for (const blade of old.blades) {
        blade.destroy()
      }
    }

    for (const node of saberNodes) {
      while (node.blades.length < bladesPerDrone) {
        node.blades.push(
          k.add([
            k.sprite("lightsaber"),
            k.pos(pivot),
            k.anchor("center"),
            k.scale(saberBladeScale),
            k.opacity(0),
            k.z(15.24 + node.blades.length * 0.002)
          ])
        )
      }

      while (node.blades.length > bladesPerDrone) {
        const oldBlade = node.blades.pop()
        oldBlade.destroy()
      }
    }
  }

  const fireCornerDroneGuns = (speed, size) => {
    if (upgradeDroneGunTier <= 0 || droneGunNodes.length <= 0) {
      return
    }

    const damage = bulletDamage * getDroneGunDamageMultiplier()
    const laneCount = upgradeDroneGunTier >= 3 ? 3 : upgradeDroneGunTier >= 2 ? 2 : 1
    const laneSpacing = size * 0.34
    const laneOffsets = Array.from(
      { length: laneCount },
      (_, i) => (i - (laneCount - 1) * 0.5) * laneSpacing
    )

    for (const droneGun of droneGunNodes) {
      const target = getNearestEnemyForPoint(droneGun.pos)
      const gunAngle = target
        ? Math.atan2(target.pos.y - droneGun.pos.y, target.pos.x - droneGun.pos.x)
        : baseGunAngle
      const dir = direction(gunAngle)
      const perp = k.vec2(-dir.y, dir.x)
      const spawnBaseX = droneGun.pos.x + dir.x * size * 0.46
      const spawnBaseY = droneGun.pos.y + dir.y * size * 0.46

      for (const laneOffset of laneOffsets) {
        const spawnPos = k.vec2(
          spawnBaseX + perp.x * laneOffset,
          spawnBaseY + perp.y * laneOffset
        )
        const bullet = k.add([
          k.sprite("bullet"),
          k.pos(spawnPos),
          k.anchor("center"),
          k.scale(size / NATIVE.bullet.w),
          k.rotate(gunAngle * (180 / Math.PI)),
          k.z(16),
          {
            dir,
            speed,
            life: 1.15,
            hitRadius: size * 0.3,
            damage,
            dead: false
          }
        ])

        bullets.push(bullet)
      }
    }
  }

  const fireAutoTurret = () => {
    const config = getAutoTurretConfig()
    if (!config || autoDrones.length <= 0) {
      return
    }

    const targetsPerDrone = Math.max(1, config.beamsPerDrone ?? 1)
    const reservedTargets = new Set()
    let firedAnyBeam = false
    let beamFxBudget = AUTO_TURRET_BEAM_FX_BUDGET

    for (const autoDrone of autoDrones) {
      for (let beamIndex = 0; beamIndex < targetsPerDrone; beamIndex++) {
        let freeTarget = null
        let freeTargetDistSq = autoTurretTargetRangeSq
        let takenTarget = null
        let takenTargetDistSq = autoTurretTargetRangeSq

        for (const enemy of enemies) {
          if (enemy.dead || !isEnemyTargetableByAim(enemy)) {
            continue
          }

          const dSq = distanceSq(enemy.pos, autoDrone.pos)
          if (dSq > autoTurretTargetRangeSq) {
            continue
          }

          if (reservedTargets.has(enemy)) {
            if (dSq < takenTargetDistSq) {
              takenTargetDistSq = dSq
              takenTarget = enemy
            }
            continue
          }

          if (dSq < freeTargetDistSq) {
            freeTargetDistSq = dSq
            freeTarget = enemy
          }
        }

        const target = freeTarget ?? takenTarget
        if (!target) {
          continue
        }

        reservedTargets.add(target)

        const toTarget = k.vec2(target.pos.x - autoDrone.pos.x, target.pos.y - autoDrone.pos.y)
        const len = Math.max(0.0001, toTarget.len())
        const dir = k.vec2(toTarget.x / len, toTarget.y / len)
        const beamEnd = getRayEndPoint(autoDrone.pos, dir)
        const beamWidth = autoBeamWidth * (1 + upgradeAutoTier * 0.08)
        firedAnyBeam = true

        if (beamFxBudget > 0) {
          createBeamFx(autoDrone.pos, beamEnd, config.beamColor, beamWidth, 0.11)
          beamFxBudget -= 1
        }

        for (const enemy of enemies) {
          if (enemy.dead || !isEnemyOnScreen(enemy)) {
            continue
          }

          const hitRadius = enemy.hitRadius + beamWidth * 0.75
          if (pointSegmentDistanceSq(enemy.pos, autoDrone.pos, beamEnd) <= hitRadius * hitRadius) {
            damageEnemy(enemy, config.damage * getWeaponDamageMultiplier(), {
              minDamage: 0.45,
              hitFlash: 0.09,
              courierDropOnKill: true
            })
          }
        }
      }
    }

    if (!firedAnyBeam) {
      return
    }

    playSfx("laserShoot", {
      volume: 0.24,
      speed: 1.1
    })
  }

  const updateDroneSystems = (dt) => {
    const droneGunCorners = getDroneGunCornerIndices()
    ensureDroneGunNodes(droneGunCorners.length)

    for (let i = 0; i < droneGunNodes.length; i++) {
      const droneGun = droneGunNodes[i]
      const cornerIndex = droneGunCorners[i]
      const pos = droneGunCornerPositions[cornerIndex] ?? pivot
      const facingAngle = droneGunCornerFacingAngles[cornerIndex] ?? baseGunAngle

      droneGun.pos.x = pos.x
      droneGun.pos.y = pos.y
      droneGun.angle = facingAngle * (180 / Math.PI) + 90
      setNodeScale(droneGun, droneGunScale, droneGunScale)
      droneGun.opacity = 0.95
    }

    const autoConfig = getAutoTurretConfig()
    if (autoConfig) {
      ensureAutoDrones(autoConfig.droneCount)
      autoTurretOrbitAngle += dt * 0.72
      const autoCount = autoDrones.length
      for (let i = 0; i < autoCount; i++) {
        const autoDrone = autoDrones[i]
        const slotAngle = autoTurretOrbitAngle + (i * Math.PI * 2) / autoCount
        const slotDir = direction(slotAngle)
        autoDrone.pos.x = pivot.x + slotDir.x * barrierRadius
        autoDrone.pos.y = pivot.y + slotDir.y * barrierRadius
        autoDrone.angle = slotAngle * (180 / Math.PI) + 90
        setNodeScale(autoDrone, autoDrone.pos.x < pivot.x ? -autoDroneScale : autoDroneScale, autoDroneScale)
        autoDrone.opacity = 0.95
      }

      autoTurretFireTimer -= dt
      if (autoTurretFireTimer <= 0) {
        fireAutoTurret()
        autoTurretFireTimer = autoConfig.cooldown
      }
    } else {
      ensureAutoDrones(0)
      autoTurretFireTimer = 0
    }

    ensureSaberNodes()
    let saberHitZoneCount = 0

    if (saberNodes.length <= 0) {
      saberHitZones.length = 0
      return
    }

    const saberOrbitSpeed = 0.9
    const saberSpinSpeed = 6.4 * getEndlessSpeedMultiplier("saber")
    saberOrbitAngle += dt * saberOrbitSpeed
    saberBladeSpin += dt * saberSpinSpeed
    const count = saberNodes.length

    for (let i = 0; i < count; i++) {
      const slotAngle = saberOrbitAngle + (i * Math.PI * 2) / count
      const slotDir = direction(slotAngle)
      const dronePosX = pivot.x + slotDir.x * barrierRadius
      const dronePosY = pivot.y + slotDir.y * barrierRadius
      const node = saberNodes[i]

      node.drone.pos.x = dronePosX
      node.drone.pos.y = dronePosY
      node.drone.angle = slotAngle * (180 / Math.PI) + 90
      setNodeScale(node.drone, dronePosX < pivot.x ? -saberDroneScale : saberDroneScale, saberDroneScale)
      node.drone.opacity = 0.94

      const bladeCount = Math.max(1, node.blades.length)
      for (let b = 0; b < node.blades.length; b++) {
        const blade = node.blades[b]
        const bladeAngle = saberBladeSpin + slotAngle * 0.2 + (b * Math.PI * 2) / bladeCount
        const bladeDir = direction(bladeAngle)
        const bladePosX = dronePosX + bladeDir.x * saberOrbitRadius
        const bladePosY = dronePosY + bladeDir.y * saberOrbitRadius

        blade.pos.x = bladePosX
        blade.pos.y = bladePosY
        blade.angle = bladeAngle * (180 / Math.PI)
        blade.opacity = 0.96

        if (!saberHitZones[saberHitZoneCount]) {
          saberHitZones[saberHitZoneCount] = {
            pos: k.vec2(bladePosX, bladePosY),
            radius: towerSize * 0.045
          }
        } else {
          saberHitZones[saberHitZoneCount].pos.x = bladePosX
          saberHitZones[saberHitZoneCount].pos.y = bladePosY
          saberHitZones[saberHitZoneCount].radius = towerSize * 0.045
        }
        saberHitZoneCount += 1
      }
    }

    saberHitZones.length = saberHitZoneCount
  }

  const closeTerminal = () => {
    if (!isStoryMode && platinumChipTerminalPauseSnapshot !== null) {
      platinumChipPowerTimer = Math.max(platinumChipPowerTimer, platinumChipTerminalPauseSnapshot)
      platinumChipTerminalPauseSnapshot = null
    }

    terminalOpen = false
    for (const obj of terminalObjects) {
      obj.destroy()
    }
    terminalObjects = []
  }

  const handleArenaBack = () => {
    if (storyCutsceneActive) {
      return true
    }

    if (gameOver) {
      hideOverlay()
      exitArenaToMenu()
      return true
    }

    if (terminalOpen) {
      closeTerminal()
      return true
    }

    if (returnToPauseMenuFromSettings()) {
      return true
    }

    if (pauseMenuOpen) {
      closePauseMenu()
      return true
    }

    if (!gameOver) {
      openPauseMenu()
      return true
    }

    return false
  }

  sceneBackHandler = handleArenaBack

  k.onKeyPress("escape", () => {
    handleArenaBack()
  })

  const applyTerminalChoice = (group) => {
    if (group === "spread" && upgradeSpreadTier < 3) {
      upgradeSpreadTier += 1
    } else if (group === "gun" && upgradeGunTier < 3) {
      upgradeGunTier += 1
    } else if (group === "shield" && upgradeShieldTier < 3) {
      upgradeShieldTier += 1

      if (upgradeShieldTier === 1) {
        barrierTimer = getBarrierDuration()
        barrierCooldownTimer = 0
      } else if (barrierTimer > 0) {
        barrierTimer = Math.max(barrierTimer, getBarrierDuration())
      }
    } else if (group === "auto" && upgradeAutoTier < 3) {
      upgradeAutoTier += 1
      autoTurretFireTimer = 0
    } else if (group === "saber" && upgradeSaberTier < 3) {
      upgradeSaberTier += 1
    } else if (group === "dronegun" && upgradeDroneGunTier < 3) {
      if (upgradeDroneGunTier <= 0) {
        droneGunAnchorCorner = Math.floor(Math.random() * 4)
      }
      upgradeDroneGunTier += 1
    }

    refreshWeaponProfile()

    playSfx("powerUp", {
      volume: 0.52,
      speed: 1.03
    })

    closeTerminal()

    const pickupCost = getUpgradePickupsRequired()
    if (hasUpgradeChoicesLeft() && upgradePickupCount >= pickupCost) {
      upgradePickupCount -= pickupCost
      k.wait(0.04, () => {
        openTerminal()
      })
    }
  }

  const openTerminal = () => {
    if (terminalOpen || !hasUpgradeChoicesLeft() || storyCutsceneActive) {
      return
    }

    if (!isStoryMode && platinumChipPowerTimer > 0 && platinumChipTerminalPauseSnapshot === null) {
      platinumChipTerminalPauseSnapshot = platinumChipPowerTimer
    }

    if (joystickActive) {
      endJoystick()
    }

    if (pauseMenuOpen) {
      closePauseMenu()
    }
    if (pauseSettingsOpen) {
      closePauseSettings()
    }

    terminalOpen = true

    const availableOptions = []
    if (upgradeSpreadTier < 3) {
      const spriteByTier = ["up2x", "up3x", "up5x"]
      const labelByTier = [t("PARALEL-I", "PARALLEL-I"), t("PARALEL-II", "PARALLEL-II"), t("PARALEL-III", "PARALLEL-III")]
      availableOptions.push({
        group: "spread",
        sprite: spriteByTier[upgradeSpreadTier],
        label: labelByTier[upgradeSpreadTier],
        desc: t("Paralel Mermi", "Parallel Bullets")
      })
    }
    if (upgradeGunTier < 3) {
      const spriteByTier = ["upDouble", "upTriple", "upQuintuple"]
      const labelByTier = [t("NAMLU 2", "BARREL 2"), t("NAMLU 3", "BARREL 3"), t("NAMLU 5", "BARREL 5")]
      availableOptions.push({
        group: "gun",
        sprite: spriteByTier[upgradeGunTier],
        label: labelByTier[upgradeGunTier],
        desc: t("Silah Sayisi", "Gun Count")
      })
    }
    if (upgradeShieldTier < 3) {
      const spriteByTier = ["up3s", "up5s", "up5sPlus"]
      const labelByTier = ["E.K.-I", "E.K.-II", "E.K.-III"]
      const descByTier = [t("Kalkan Suresi", "Shield Time"), t("Kalkan Suresi", "Shield Time"), t("Genisleyen Cap", "Expanding Radius")]
      availableOptions.push({
        group: "shield",
        sprite: spriteByTier[upgradeShieldTier],
        label: labelByTier[upgradeShieldTier],
        desc: descByTier[upgradeShieldTier]
      })
    }
    if (upgradeAutoTier < 3) {
      const spriteByTier = ["upLaserTurret", "upAutoTurret", "drone"]
      const labelByTier = [t("TARET-I", "TURRET-I"), t("TARET-II", "TURRET-II"), t("TARET-III", "TURRET-III")]
      availableOptions.push({
        group: "auto",
        sprite: spriteByTier[upgradeAutoTier],
        label: labelByTier[upgradeAutoTier],
        desc: t("Delici Isin", "Piercing Beam")
      })
    }
    if (upgradeSaberTier < 3) {
      const spriteByTier = ["upSaber1", "upSaber2", "upSaber3"]
      const labelByTier = ["SABER-I", "SABER-II", "SABER-III"]
      availableOptions.push({
        group: "saber",
        sprite: spriteByTier[upgradeSaberTier],
        label: labelByTier[upgradeSaberTier],
        desc: t("Donen Kilic", "Orbiting Blades")
      })
    }
    if (upgradeDroneGunTier < 3) {
      const spriteByTier = ["upDroneGun1", "upDroneGun2", "upDroneGun3"]
      const labelByTier = [
        "DG-I",
        "DG-II",
        "DG-III"
      ]
      availableOptions.push({
        group: "dronegun",
        sprite: spriteByTier[upgradeDroneGunTier],
        label: labelByTier[upgradeDroneGunTier],
        desc: t("Kose Taret", "Corner Turret")
      })
    }

    for (let i = availableOptions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      const temp = availableOptions[i]
      availableOptions[i] = availableOptions[j]
      availableOptions[j] = temp
    }

    const options = availableOptions.slice(0, Math.min(3, availableOptions.length))

    if (options.length === 0) {
      terminalOpen = false
      return
    }

    const shade = k.add([
      k.rect(w, h),
      k.pos(0, 0),
      k.color(0, 0, 0),
      k.opacity(0.7),
      k.area(),
      k.z(96)
    ])

    const compactTerminalUi = IS_MOBILE_FULLSCREEN || w <= 430 || h <= 820
    const panelW = compactTerminalUi ? Math.min(w * 0.92, 420) : Math.min(w * 0.84, 434)
    const panelH = panelW * (NATIVE.terminal.h / NATIVE.terminal.w)
    const panelScale = panelW / NATIVE.terminal.w
    const panelPos = k.vec2(w * 0.5, h * 0.53)

    const panelShadow = k.add([
      k.sprite("terminal"),
      k.pos(panelPos.x + 4, panelPos.y + 7),
      k.anchor("center"),
      k.scale(panelScale),
      k.color(0, 0, 0),
      k.opacity(0.34),
      k.z(97)
    ])

    const panel = k.add([
      k.sprite("terminal"),
      k.pos(panelPos),
      k.anchor("center"),
      k.scale(panelScale),
      k.z(98)
    ])

    const title = k.add([
      k.text(t("TERMINAL", "TERMINAL"), {
        size: compactTerminalUi ? 19 : 24
      }),
      k.pos(w * 0.5, panelPos.y - panelH * (compactTerminalUi ? 0.2 : 0.17)),
      k.anchor("center"),
      k.color(208, 255, 205),
      k.z(100)
    ])

    const subtitle = k.add([
      k.text(t("Bir guclendirme sec", "Choose an upgrade"), {
        size: compactTerminalUi ? 11 : 13
      }),
      k.pos(w * 0.5, title.pos.y + (compactTerminalUi ? 12 : 14)),
      k.anchor("center"),
      k.color(144, 198, 150),
      k.z(100)
    ])

    const optionGap = compactTerminalUi ? clamp(panelW * 0.016, 4, 8) : clamp(panelW * 0.02, 5, 10)
    const maxRowW = Math.min(w - (compactTerminalUi ? 20 : 30), panelW * (compactTerminalUi ? 0.82 : 0.7))
    const optionAreaW = clamp(
      (maxRowW - Math.max(0, options.length - 1) * optionGap) / options.length,
      compactTerminalUi ? 56 : 66,
      compactTerminalUi ? 86 : 92
    )
    const optionAreaH = clamp(
      optionAreaW * (compactTerminalUi ? 1.18 : 1.02),
      compactTerminalUi ? 86 : 78,
      compactTerminalUi ? 122 : 104
    )
    const rowW = options.length * optionAreaW + Math.max(0, options.length - 1) * optionGap
    const rowStartX = w * 0.5 - rowW * 0.5 + optionAreaW * 0.5
    const rowY = clamp(
      panelPos.y + panelH * (compactTerminalUi ? 0.16 : 0.09),
      optionAreaH * 0.5 + 20,
      h - optionAreaH * 0.5 - 96
    )
    const showOptionDesc = !compactTerminalUi || options.length <= 2
    const labelSize = clamp(
      Math.round(optionAreaW * (compactTerminalUi ? 0.17 : 0.2)),
      compactTerminalUi ? 9 : 12,
      compactTerminalUi ? 12 : 16
    )
    const descSize = clamp(Math.round(optionAreaW * 0.13), 8, 10)
    const labelY = rowY + optionAreaH * (showOptionDesc ? (compactTerminalUi ? 0.17 : 0.27) : (compactTerminalUi ? 0.24 : 0.29))
    const descY = rowY + optionAreaH * (compactTerminalUi ? 0.39 : 0.37)

    const added = [shade, panelShadow, panel, title, subtitle]

    options.forEach((option, i) => {
      const x = rowStartX + i * (optionAreaW + optionGap)
      const card = k.add([
        k.rect(optionAreaW, optionAreaH),
        k.pos(x, rowY),
        k.anchor("center"),
        k.color(0, 0, 0),
        k.opacity(0),
        k.area(),
        k.z(99)
      ])

      const iconNative = NATIVE[option.sprite]
      const iconTargetW = optionAreaW * (compactTerminalUi ? 0.72 : 0.78)
      const iconTargetH = optionAreaH * (compactTerminalUi ? 0.4 : 0.45)
      const iconScale = Math.min(iconTargetW / iconNative.w, iconTargetH / iconNative.h)
      const icon = k.add([
        k.sprite(option.sprite),
        k.pos(x, rowY - optionAreaH * (compactTerminalUi ? 0.22 : 0.11)),
        k.anchor("center"),
        k.scale(iconScale),
        k.z(100)
      ])

      const label = k.add([
        k.text(option.label, {
          size: labelSize,
          width: optionAreaW * 0.94,
          align: "center",
          lineSpacing: 1
        }),
        k.pos(x, labelY),
        k.anchor("center"),
        k.color(204, 255, 204),
        k.z(100)
      ])

      const desc = showOptionDesc
        ? k.add([
            k.text(option.desc, {
              size: descSize,
              width: optionAreaW * 0.94,
              align: "center",
              lineSpacing: 1
            }),
            k.pos(x, descY),
            k.anchor("center"),
            k.color(130, 178, 138),
            k.z(100)
          ])
        : null

      card.onHover(() => {
        icon.scale = k.vec2(iconScale * 1.03)
        label.color = k.rgb(224, 255, 221)
        if (desc) {
          desc.color = k.rgb(158, 206, 160)
        }
      })
      card.onHoverEnd(() => {
        icon.scale = k.vec2(iconScale)
        label.color = k.rgb(204, 255, 204)
        if (desc) {
          desc.color = k.rgb(130, 178, 138)
        }
      })
      card.onClick(() => {
        applyTerminalChoice(option.group)
      })

      added.push(card, icon, label)
      if (desc) {
        added.push(desc)
      }
    })

    terminalObjects = added
  }

  const buildFormationSpawn = (side, slot, spacing, laneOffset, depthTowardCenter) => {
    const margin = 92

    if (side === "top") {
      return k.vec2(
        clamp(w * 0.5 + laneOffset + slot * spacing, -margin * 0.5, w + margin * 0.5),
        -margin + depthTowardCenter
      )
    }

    if (side === "right") {
      return k.vec2(
        w + margin - depthTowardCenter,
        clamp(h * 0.5 + laneOffset + slot * spacing, -margin * 0.5, h + margin * 0.5)
      )
    }

    if (side === "bottom") {
      return k.vec2(
        clamp(w * 0.5 + laneOffset + slot * spacing, -margin * 0.5, w + margin * 0.5),
        h + margin - depthTowardCenter
      )
    }

    return k.vec2(
      -margin + depthTowardCenter,
      clamp(h * 0.5 + laneOffset + slot * spacing, -margin * 0.5, h + margin * 0.5)
    )
  }

  const queueFormation = () => {
    const powerTier = isStoryMode ? getPowerTier() : getEndlessSpawnPowerTier()
    const pressure = getPressure()
    const sideIndex = formationWaveIndex % FORMATION_SIDES.length
    const side = FORMATION_SIDES[sideIndex]
    formationWaveIndex += 1

    const buildWave = (waveSide, countBias = 0) => {
      const patternRoll = Math.random()
      let pattern = "line"

      if (patternRoll > 0.66) {
        pattern = "wedge"
      } else if (patternRoll > 0.33) {
        pattern = "arc"
      }

      const baseCount = Math.floor(Math.max(3, 3 + powerTier * 0.8 + (pressure - 1) * 2 + countBias))
      const plusOneChance = clamp(0.24 + powerTier * 0.07 + (pressure - 1) * 0.1, 0.24, 0.96)
      const count = baseCount + (Math.random() < plusOneChance ? 1 : 0)
      const spacing = clamp(82 - powerTier * 1.9 - (pressure - 1) * 5.5, 32, 82)
      const laneOffset =
        waveSide === "top" || waveSide === "bottom"
          ? rand(-w * 0.17, w * 0.17)
          : rand(-h * 0.15, h * 0.15)
      const slots = Array.from({ length: count }, (_, i) => i - (count - 1) / 2)

      if (pattern === "wedge") {
        slots.sort((a, b) => Math.abs(a) - Math.abs(b))
      }

      return slots.map((slot) => {
        let depthTowardCenter = rand(-4, 4)

        if (pattern === "arc") {
          depthTowardCenter = Math.abs(slot) * 16 + rand(-3, 5)
        } else if (pattern === "wedge") {
          depthTowardCenter = Math.max(0, 30 - Math.abs(slot) * 12) + rand(-2, 2)
        }

        return {
          pos: buildFormationSpawn(waveSide, slot, spacing, laneOffset, depthTowardCenter),
          forceHeavy: Math.random() < clamp(ENEMY1_CHANCE * (1 + powerTier * 0.18 - Math.abs(slot) * 0.2), 0.1, 0.9)
        }
      })
    }

    const primaryWave = buildWave(side)
    formationQueue = primaryWave

    const pincerChance = clamp(0.1 + powerTier * 0.1 + getTimePressure() * 0.08, 0.1, 0.72)
    if ((powerTier >= 4 || endlessDifficultyElapsed > 150) && Math.random() < pincerChance) {
      const oppositeSide = FORMATION_SIDES[(sideIndex + 2) % FORMATION_SIDES.length]
      const secondaryWave = buildWave(oppositeSide, -1)
      const merged = []
      const maxLen = Math.max(primaryWave.length, secondaryWave.length)

      for (let i = 0; i < maxLen; i++) {
        if (i < primaryWave.length) {
          merged.push(primaryWave[i])
        }
        if (i < secondaryWave.length) {
          merged.push(secondaryWave[i])
        }
      }

      formationQueue = merged
    }
  }

  const createAttacker = (spawnSpec = null) => {
    const forceHeavy = Boolean(spawnSpec?.forceHeavy)
    const useEnemy1 = forceHeavy || Math.random() < ENEMY1_CHANCE
    const useEnemyX = !useEnemy1 && Math.random() < ENEMYX_CHANCE
    const powerTier = isStoryMode ? getPowerTier() : getEndlessSpawnPowerTier()
    const pressure = getPressure()
    const timePressure = getTimePressure()
    const size = useEnemy1 ? rand(62, 82) : useEnemyX ? rand(56, 76) : rand(52, 72)
    const spriteName = useEnemy1 ? "enemy1" : useEnemyX ? "enemyX" : "enemy2"
    const nativeSize = useEnemy1 ? NATIVE.enemy1.w : useEnemyX ? NATIVE.enemyX.w : NATIVE.enemy2.w
    const scaleValue = size / nativeSize
    const spawnPos = spawnSpec?.pos ?? spawnFromEdge(w, h, size * 0.8)
    const baseTint = useEnemy1 ? [214, 255, 214] : useEnemyX ? [255, 214, 214] : [255, 255, 255]
    const kind = useEnemy1 ? "enemy1" : useEnemyX ? "enemyx" : "enemy2"
    const metalFatigue = getMetalFatigue()
    const metalArmor = isStoryMode
      ? clamp(metalFatigue * 0.3, 0, 0.5)
      : metalFatigue <= 0
        ? 0
        : clamp(
            ENDLESS_ARMOR_BASE + metalFatigue * ENDLESS_ARMOR_PER_FATIGUE,
            0,
            ENDLESS_ARMOR_MAX
          )
    const hpMultiplier = isStoryMode
      ? 1 + metalFatigue * 1.05
      : (1 + metalFatigue * ENDLESS_HP_FATIGUE_SCALE) * getEndlessPowerHpMultiplier()
    const hpBase = isStoryMode
      ? useEnemy1
        ? 10 + Math.floor(powerTier * 1.2)
        : useEnemyX
          ? 1 + Math.floor(powerTier * 0.8)
          : 1 + Math.floor(powerTier * 0.55)
      : useEnemy1
        ? 8 + Math.floor(timePressure * 2.8)
        : useEnemyX
          ? 1 + Math.floor(timePressure * 2.2)
          : 1 + Math.floor(timePressure * 1.9)
    const hp = Math.max(1, Math.ceil(hpBase * hpMultiplier))
    const baseDamage = useEnemy1 ? 5 : useEnemyX ? 4 : 1
    const pressureDelta = Math.max(0, pressure - 1)
    const scaledDamageBonus = useEnemyX
      ? 0
      : isStoryMode
        ? useEnemy1
          ? Math.floor(pressureDelta * 0.6)
          : Math.floor(pressureDelta * 0.4)
        : useEnemy1
          ? Math.floor(pressureDelta * 2)
          : Math.floor(pressureDelta * 1.4)
    const damage = baseDamage + scaledDamageBonus
    const speed = useEnemy1
      ? rand(30, 44) * pressure
      : useEnemyX
        ? rand(52, 76) * pressure
        : rand(46, 70) * pressure

    const startAngle = ENEMY_FRAME_ANGLES[Math.floor(Math.random() * ENEMY_FRAME_ANGLES.length)]
    const startFrameIndex = getEnemyFrameIndexFromAngle(startAngle)

    const enemy = k.add([
      k.sprite(spriteName),
      k.pos(spawnPos),
      k.anchor("center"),
      k.scale(scaleValue),
      k.rotate(startAngle),
      k.color(baseTint[0], baseTint[1], baseTint[2]),
      k.z(12),
      {
        speed,
        frameFlipTimer: useEnemy1 ? rand(0.08, 0.18) : rand(0.05, 0.14),
        frameAngleIndex: startFrameIndex,
        kind,
        damage,
        hp,
        maxHp: hp,
        hitRadius: size * (useEnemy1 ? 0.34 : useEnemyX ? 0.3 : 0.31),
        hitFlash: 0,
        barrierTick: 0,
        saberTick: 0,
        metalArmor,
        baseTint,
        dead: false,
        size
      }
      ])

    enemies.push(enemy)
    aliveEnemyCount += 1
  }

  const pickCourierLane = (margin = 92) => {
    const verticalLaneLeftX = w * 0.14
    const verticalLaneRightX = w * 0.86
    const horizontalLaneTopA = h * 0.17
    const horizontalLaneTopB = h * 0.29
    const horizontalLaneBottomA = h * 0.71
    const horizontalLaneBottomB = h * 0.83

    const lanes = [
      { spawnPos: k.vec2(verticalLaneLeftX, -margin), dir: k.vec2(0, 1) },
      { spawnPos: k.vec2(verticalLaneLeftX, h + margin), dir: k.vec2(0, -1) },
      { spawnPos: k.vec2(verticalLaneRightX, -margin), dir: k.vec2(0, 1) },
      { spawnPos: k.vec2(verticalLaneRightX, h + margin), dir: k.vec2(0, -1) },
      { spawnPos: k.vec2(-margin, horizontalLaneTopA), dir: k.vec2(1, 0) },
      { spawnPos: k.vec2(w + margin, horizontalLaneTopA), dir: k.vec2(-1, 0) },
      { spawnPos: k.vec2(-margin, horizontalLaneTopB), dir: k.vec2(1, 0) },
      { spawnPos: k.vec2(w + margin, horizontalLaneTopB), dir: k.vec2(-1, 0) },
      { spawnPos: k.vec2(-margin, horizontalLaneBottomA), dir: k.vec2(1, 0) },
      { spawnPos: k.vec2(w + margin, horizontalLaneBottomA), dir: k.vec2(-1, 0) },
      { spawnPos: k.vec2(-margin, horizontalLaneBottomB), dir: k.vec2(1, 0) },
      { spawnPos: k.vec2(w + margin, horizontalLaneBottomB), dir: k.vec2(-1, 0) }
    ]

    return lanes[Math.floor(Math.random() * lanes.length)]
  }

  const createCourier = () => {
    const margin = 92
    const size = rand(84, 112)
    const scaleValue = size / NATIVE.enemy3.w
    const lane = pickCourierLane(margin)
    const spawnPos = lane.spawnPos
    const dir = lane.dir
    const startAngle = ENEMY_FRAME_ANGLES[Math.floor(Math.random() * ENEMY_FRAME_ANGLES.length)]
    const startFrameIndex = getEnemyFrameIndexFromAngle(startAngle)

    const courier = k.add([
      k.sprite("enemy3"),
      k.pos(spawnPos),
      k.anchor("center"),
      k.scale(scaleValue),
      k.rotate(startAngle),
      k.z(11.5),
      {
        kind: "courier",
        dir,
        speed: rand(64, 90),
        frameFlipTimer: rand(0.06, 0.14),
        frameAngleIndex: startFrameIndex,
        hp: 1,
        maxHp: 1,
        damage: 0,
        hitRadius: size * 0.3,
        hitFlash: 0,
        saberTick: 0,
        dead: false,
        size
      }
    ])

    enemies.push(courier)
    aliveEnemyCount += 1
  }

  const createEnemy0 = () => {
    const margin = 92
    const size = rand(112, 142)
    const scaleValue = size / NATIVE.enemy0.w
    const lane = pickCourierLane(margin)
    const spawnPos = lane.spawnPos
    const dir = lane.dir
    const startAngle = ENEMY_FRAME_ANGLES[Math.floor(Math.random() * ENEMY_FRAME_ANGLES.length)]
    const startFrameIndex = getEnemyFrameIndexFromAngle(startAngle)

    const enemy0 = k.add([
      k.sprite("enemy0"),
      k.pos(spawnPos),
      k.anchor("center"),
      k.scale(scaleValue),
      k.rotate(startAngle),
      k.color(230, 255, 232),
      k.z(11.55),
      {
        kind: "enemy0",
        dir,
        speed: rand(46, 64),
        frameFlipTimer: rand(0.06, 0.14),
        frameAngleIndex: startFrameIndex,
        hp: 32,
        maxHp: 32,
        damage: 0,
        hitRadius: size * 0.34,
        hitFlash: 0,
        saberTick: 0,
        metalArmor: 0.22,
        dead: false,
        size
      }
    ])

    enemies.push(enemy0)
    aliveEnemyCount += 1
  }

  const createPickup = (pickupType, dropPos) => {
    const isUpgrade = pickupType === "upgrade"
    const isChip = pickupType === "chip"
    const spriteName = isUpgrade ? "upgrade" : isChip ? "platinumChip" : "regen"
    const nativeSize = isUpgrade
      ? NATIVE.upgrade.w
      : isChip
        ? NATIVE.platinumChip.w
        : NATIVE.regen.w
    const size = isUpgrade ? 36 : isChip ? 34 : 34
    const scaleValue = size / nativeSize
    const toTower = k.vec2(tower.pos.x - dropPos.x, tower.pos.y - dropPos.y)
    const dirLen = Math.max(0.0001, toTower.len())
    const dir = k.vec2(toTower.x / dirLen, toTower.y / dirLen)
    const initialSpeed = rand(230, 340)

    const pickup = k.add([
      k.sprite(spriteName),
      k.pos(dropPos),
      k.anchor("center"),
      k.scale(scaleValue),
      k.rotate(rand(0, 360)),
      k.opacity(0.95),
      k.z(15.5),
      {
        kind: "pickup",
        pickupType,
        vel: dir.scale(initialSpeed).add(k.vec2(rand(-28, 28), rand(-28, 28))),
        spin: rand(-190, 190),
        life: 7.5,
        hitRadius: size * 0.3,
        dead: false
      }
    ])

    pickups.push(pickup)
  }

  const toFinite = (value, fallback = 0) => {
    const num = Number(value)
    return Number.isFinite(num) ? num : fallback
  }

  const toVec = (raw, fallback) => {
    const x = toFinite(raw?.x, fallback.x)
    const y = toFinite(raw?.y, fallback.y)
    return k.vec2(x, y)
  }

  const buildEnemyFromState = (data) => {
    if (!data || typeof data !== "object") {
      return
    }

    const kind = data.kind
    if (kind === "courier" || kind === "enemy0") {
      const useEnemy0 = kind === "enemy0"
      const size = clamp(toFinite(data.size, 96), 70, 132)
      const scaleValue = size / (useEnemy0 ? NATIVE.enemy0.w : NATIVE.enemy3.w)
      const dirRaw = toVec(data.dir, k.vec2(1, 0))
      const dirLen = Math.max(0.0001, dirRaw.len())
      const dir = k.vec2(dirRaw.x / dirLen, dirRaw.y / dirLen)
      const defaultAngle = ENEMY_FRAME_ANGLES[Math.floor(Math.random() * ENEMY_FRAME_ANGLES.length)]
      const resolvedAngle = toFinite(data.angle, defaultAngle)
      const frameAngleIndex = Number.isFinite(data.frameAngleIndex)
        ? normalizeEnemyFrameIndex(data.frameAngleIndex)
        : getEnemyFrameIndexFromAngle(resolvedAngle)
      const courier = k.add([
        k.sprite(useEnemy0 ? "enemy0" : "enemy3"),
        k.pos(toVec(data.pos, k.vec2(w * 0.5, h * 0.5))),
        k.anchor("center"),
        k.scale(scaleValue),
        k.rotate(resolvedAngle),
        k.z(11.5),
        {
          kind: useEnemy0 ? "enemy0" : "courier",
          dir,
          speed: clamp(toFinite(data.speed, 76), 30, 180),
          frameFlipTimer: Math.max(0.01, toFinite(data.frameFlipTimer, 0.1)),
          frameAngleIndex,
          hp: clamp(toFinite(data.hp, useEnemy0 ? 24 : 1), 1, useEnemy0 ? 80 : 10),
          maxHp: clamp(toFinite(data.maxHp, data.hp ?? (useEnemy0 ? 24 : 1)), 1, useEnemy0 ? 80 : 10),
          damage: 0,
          hitRadius: clamp(toFinite(data.hitRadius, size * 0.3), 6, size * 0.8),
          hitFlash: clamp(toFinite(data.hitFlash, 0), 0, 1),
          saberTick: Math.max(0, toFinite(data.saberTick, 0)),
          metalArmor: clamp(toFinite(data.metalArmor, useEnemy0 ? 0.22 : 0), 0, 0.5),
          dead: false,
          size
        }
      ])

      enemies.push(courier)
      aliveEnemyCount += 1
      return
    }

    const resolvedKind = kind === "enemy1" || kind === "enemyx" ? kind : "enemy2"
    const spriteName = resolvedKind === "enemy1" ? "enemy1" : resolvedKind === "enemyx" ? "enemyX" : "enemy2"
    const nativeSize =
      resolvedKind === "enemy1" ? NATIVE.enemy1.w : resolvedKind === "enemyx" ? NATIVE.enemyX.w : NATIVE.enemy2.w
    const defaultSize = resolvedKind === "enemy1" ? 74 : resolvedKind === "enemyx" ? 66 : 60
    const size = clamp(toFinite(data.size, defaultSize), 38, 120)
    const scaleValue = size / nativeSize
    const defaultTint = resolvedKind === "enemy1" ? [214, 255, 214] : resolvedKind === "enemyx" ? [255, 214, 214] : [255, 255, 255]
    const tint = Array.isArray(data.baseTint) && data.baseTint.length >= 3
      ? [
          clamp(Math.floor(toFinite(data.baseTint[0], defaultTint[0])), 0, 255),
          clamp(Math.floor(toFinite(data.baseTint[1], defaultTint[1])), 0, 255),
          clamp(Math.floor(toFinite(data.baseTint[2], defaultTint[2])), 0, 255)
        ]
      : defaultTint
    const ratio = resolvedKind === "enemy1" ? 0.34 : resolvedKind === "enemyx" ? 0.3 : 0.31
    const hp = Math.max(0.1, toFinite(data.hp, 1))
    const maxHp = Math.max(hp, toFinite(data.maxHp, hp))
    const resolvedAngle = toFinite(data.angle, ENEMY_FRAME_ANGLES[Math.floor(Math.random() * ENEMY_FRAME_ANGLES.length)])
    const frameAngleIndex = Number.isFinite(data.frameAngleIndex)
      ? normalizeEnemyFrameIndex(data.frameAngleIndex)
      : getEnemyFrameIndexFromAngle(resolvedAngle)

    const enemy = k.add([
      k.sprite(spriteName),
      k.pos(toVec(data.pos, k.vec2(w * 0.5, h * 0.5))),
      k.anchor("center"),
      k.scale(scaleValue),
      k.rotate(resolvedAngle),
      k.color(tint[0], tint[1], tint[2]),
      k.z(12),
      {
        speed: Math.max(4, toFinite(data.speed, 48)),
        frameFlipTimer: Math.max(0.01, toFinite(data.frameFlipTimer, resolvedKind === "enemy1" ? 0.12 : 0.09)),
        frameAngleIndex,
        kind: resolvedKind,
        damage: Math.max(0, toFinite(data.damage, resolvedKind === "enemy2" ? 2 : 4)),
        hp,
        maxHp,
        hitRadius: clamp(toFinite(data.hitRadius, size * ratio), 5, size * 0.8),
        hitFlash: clamp(toFinite(data.hitFlash, 0), 0, 1),
        barrierTick: Math.max(0, toFinite(data.barrierTick, 0)),
        saberTick: Math.max(0, toFinite(data.saberTick, 0)),
        metalArmor: clamp(toFinite(data.metalArmor, 0), 0, 0.5),
        baseTint: tint,
        dead: false,
        size
      }
    ])

    enemies.push(enemy)
    aliveEnemyCount += 1
  }

  const buildBulletFromState = (data) => {
    if (!data || typeof data !== "object") {
      return
    }

    const size = clamp(toFinite(data.size, 36), 14, 72)
    const scaleValue = size / NATIVE.bullet.w
    const dirRaw = toVec(data.dir, k.vec2(1, 0))
    const dirLen = Math.max(0.0001, dirRaw.len())
    const dir = k.vec2(dirRaw.x / dirLen, dirRaw.y / dirLen)
    const bullet = k.add([
      k.sprite("bullet"),
      k.pos(toVec(data.pos, pivot)),
      k.anchor("center"),
      k.scale(scaleValue),
      k.rotate(Math.atan2(dir.y, dir.x) * (180 / Math.PI)),
      k.z(16),
      {
        dir,
        speed: Math.max(40, toFinite(data.speed, 640)),
        life: Math.max(0.01, toFinite(data.life, 0.65)),
        hitRadius: clamp(toFinite(data.hitRadius, size * 0.3), 4, size * 0.8),
        damage: Math.max(0.1, toFinite(data.damage, 1)),
        dead: false
      }
    ])

    bullets.push(bullet)
  }

  const buildPickupFromState = (data) => {
    if (!data || typeof data !== "object") {
      return
    }

    const pickupType = data.pickupType === "upgrade" ? "upgrade" : data.pickupType === "chip" ? "chip" : "regen"
    const spriteName = pickupType === "upgrade" ? "upgrade" : pickupType === "chip" ? "platinumChip" : "regen"
    const nativeSize =
      pickupType === "upgrade"
        ? NATIVE.upgrade.w
        : pickupType === "chip"
          ? NATIVE.platinumChip.w
          : NATIVE.regen.w
    const size = pickupType === "upgrade" ? 36 : 34
    const scaleValue = size / nativeSize

    const pickup = k.add([
      k.sprite(spriteName),
      k.pos(toVec(data.pos, pivot)),
      k.anchor("center"),
      k.scale(scaleValue),
      k.rotate(toFinite(data.angle, 0)),
      k.opacity(0.95),
      k.z(15.5),
      {
        kind: "pickup",
        pickupType,
        vel: toVec(data.vel, k.vec2(0, 0)),
        spin: toFinite(data.spin, 0),
        life: Math.max(0.1, toFinite(data.life, 3.8)),
        hitRadius: clamp(toFinite(data.hitRadius, size * 0.3), 6, size * 0.8),
        dead: false
      }
    ])

    pickups.push(pickup)
  }

  const serializeStoryState = () => ({
    version: 2,
    day: storyDay,
    wave: storyWave,
    elapsed,
    score,
    health,
    fireTimer,
    formationSpawnTimer,
    formationBreakTimer,
    formationWaveIndex,
    formationQueue: formationQueue.map((item) => ({
      x: toFinite(item?.pos?.x, w * 0.5),
      y: toFinite(item?.pos?.y, h * 0.5),
      forceHeavy: Boolean(item?.forceHeavy)
    })),
    courierSpawnTimer,
    upgradePickupCount,
    upgradeSpreadTier,
    upgradeGunTier,
    upgradeShieldTier,
    upgradeAutoTier,
    upgradeSaberTier,
    upgradeDroneGunTier,
    droneGunAnchorCorner,
    barrierTimer,
    barrierCooldownTimer,
    autoTurretFireTimer,
    autoTurretOrbitAngle,
    saberOrbitAngle,
    saberBladeSpin,
    baseGunAngle,
    storyWaveIntroTimer,
    storyWaveTimer,
    storyWaveAwaitingClear,
    storyDayTransitionPhase,
    storyDayTransitionTimer,
    storyIntroTransitionPhase: "none",
    storyIntroTransitionTimer: 0,
    storyEnemyXHitCount,
    storyTotalEnemyXProgress,
    storyAllDaysSuccessful,
    storyNeutralChapterPlayed,
    enemies: enemies
      .filter((enemy) => !enemy.dead)
      .map((enemy) => ({
        kind: enemy.kind,
        pos: { x: enemy.pos.x, y: enemy.pos.y },
        angle: enemy.angle,
        speed: enemy.speed,
        frameFlipTimer: enemy.frameFlipTimer,
        frameAngleIndex: enemy.frameAngleIndex,
        damage: enemy.damage,
        hp: enemy.hp,
        maxHp: enemy.maxHp,
        hitRadius: enemy.hitRadius,
        hitFlash: enemy.hitFlash,
        barrierTick: enemy.barrierTick,
        saberTick: enemy.saberTick,
        metalArmor: enemy.metalArmor,
        baseTint: enemy.baseTint,
        size: enemy.size,
        dir:
          enemy.kind === "courier" || enemy.kind === "enemy0"
            ? { x: enemy.dir?.x ?? 0, y: enemy.dir?.y ?? 0 }
            : undefined
      })),
    bullets: bullets
      .filter((bullet) => !bullet.dead)
      .map((bullet) => ({
        pos: { x: bullet.pos.x, y: bullet.pos.y },
        dir: { x: bullet.dir.x, y: bullet.dir.y },
        speed: bullet.speed,
        life: bullet.life,
        hitRadius: bullet.hitRadius,
        damage: bullet.damage,
        size: bullet.hitRadius / 0.3
      })),
    pickups: pickups
      .filter((pickup) => !pickup.dead)
      .map((pickup) => ({
        pickupType: pickup.pickupType,
        pos: { x: pickup.pos.x, y: pickup.pos.y },
        vel: { x: pickup.vel.x, y: pickup.vel.y },
        spin: pickup.spin,
        angle: pickup.angle,
        life: pickup.life,
        hitRadius: pickup.hitRadius
      }))
  })

  const persistStoryState = () => {
    if (!isStoryMode || gameOver || storyCutsceneActive) {
      return
    }

    const snapshot = serializeStoryState()
    saveStoryProgress(snapshot.day, snapshot.wave)
    saveStoryState(snapshot)
  }

  function exitArenaToMenu() {
    hideStoryLog()
    if (isStoryMode) {
      if (gameOver) {
        clearStoryProgress()
        clearStoryState()
      } else {
        persistStoryState()
      }
    }

    k.go("menu")
  }

  const restoreStoryState = (savedState) => {
    if (!savedState || typeof savedState !== "object") {
      return false
    }

    storyDay = clamp(Math.floor(toFinite(savedState.day, storyDay)), 1, storyTotalDays)
    storyWave = clamp(Math.floor(toFinite(savedState.wave, storyWave)), 1, storyWavesPerDay)
    elapsed = Math.max(0, toFinite(savedState.elapsed, elapsed))
    score = Math.max(0, Math.floor(toFinite(savedState.score, score)))
    health = clamp(toFinite(savedState.health, health), 0, 100)
    fireTimer = Math.max(0, toFinite(savedState.fireTimer, 0))
    formationSpawnTimer = Math.max(0, toFinite(savedState.formationSpawnTimer, formationSpawnTimer))
    formationBreakTimer = Math.max(0, toFinite(savedState.formationBreakTimer, formationBreakTimer))
    formationWaveIndex = Math.max(0, Math.floor(toFinite(savedState.formationWaveIndex, formationWaveIndex)))
    formationQueue = Array.isArray(savedState.formationQueue)
      ? savedState.formationQueue
          .map((item) => ({
            pos: k.vec2(
              clamp(toFinite(item?.x, w * 0.5), -220, w + 220),
              clamp(toFinite(item?.y, h * 0.5), -220, h + 220)
            ),
            forceHeavy: Boolean(item?.forceHeavy)
          }))
      : []
    courierSpawnTimer = Math.max(0.05, toFinite(savedState.courierSpawnTimer, courierSpawnTimer))
    upgradePickupCount = Math.max(0, Math.floor(toFinite(savedState.upgradePickupCount, upgradePickupCount)))
    upgradeSpreadTier = clamp(Math.floor(toFinite(savedState.upgradeSpreadTier, upgradeSpreadTier)), 0, 3)
    upgradeGunTier = clamp(Math.floor(toFinite(savedState.upgradeGunTier, upgradeGunTier)), 0, 3)
    upgradeShieldTier = clamp(Math.floor(toFinite(savedState.upgradeShieldTier, upgradeShieldTier)), 0, 3)
    upgradeAutoTier = clamp(Math.floor(toFinite(savedState.upgradeAutoTier, upgradeAutoTier)), 0, 3)
    upgradeSaberTier = clamp(Math.floor(toFinite(savedState.upgradeSaberTier, upgradeSaberTier)), 0, 3)
    upgradeDroneGunTier = clamp(Math.floor(toFinite(savedState.upgradeDroneGunTier, upgradeDroneGunTier)), 0, 3)
    droneGunAnchorCorner = clamp(Math.floor(toFinite(savedState.droneGunAnchorCorner, droneGunAnchorCorner)), 0, 3)
    barrierTimer = Math.max(0, toFinite(savedState.barrierTimer, barrierTimer))
    barrierCooldownTimer = Math.max(0, toFinite(savedState.barrierCooldownTimer, barrierCooldownTimer))
    autoTurretFireTimer = Math.max(0, toFinite(savedState.autoTurretFireTimer, autoTurretFireTimer))
    autoTurretOrbitAngle = toFinite(savedState.autoTurretOrbitAngle, autoTurretOrbitAngle)
    saberOrbitAngle = toFinite(savedState.saberOrbitAngle, saberOrbitAngle)
    saberBladeSpin = toFinite(savedState.saberBladeSpin, saberBladeSpin)
    baseGunAngle = toFinite(savedState.baseGunAngle, baseGunAngle)
    storyWaveIntroTimer = Math.max(0, toFinite(savedState.storyWaveIntroTimer, storyWaveIntroTimer))
    storyWaveTimer = Math.max(0, toFinite(savedState.storyWaveTimer, storyWaveTimer))
    storyWaveAwaitingClear = Boolean(savedState.storyWaveAwaitingClear)
    storyDayTransitionPhase = ["none", "fadeOut", "hold", "fadeIn"].includes(savedState.storyDayTransitionPhase)
      ? savedState.storyDayTransitionPhase
      : "none"
    storyDayTransitionTimer = Math.max(0, toFinite(savedState.storyDayTransitionTimer, storyDayTransitionTimer))
    storyIntroTransitionPhase = "none"
    storyIntroTransitionTimer = 0
    storyEnemyXHitCount = Math.max(0, Math.floor(toFinite(savedState.storyEnemyXHitCount, storyEnemyXHitCount)))
    const restoredCompletedDays = Math.max(0, storyDay - 1)
    storyTotalEnemyXProgress = Math.max(
      0,
      Math.floor(toFinite(savedState.storyTotalEnemyXProgress, restoredCompletedDays * STORY_DAILY_ENEMYX_TARGET))
    )
    storyAllDaysSuccessful = savedState.storyAllDaysSuccessful === false ? false : true
    storyNeutralChapterPlayed = Boolean(savedState.storyNeutralChapterPlayed)
    storyCutsceneActive = false
    storyOpeningLogStarted = true
    hideStoryLog()

    refreshWeaponProfile()
    scoreValue.textContent = String(score)
    scoreHudText.text = `${t("Skor", "Score")}: ${score}`
    healthVisualRatio = clamp(health / 100, 0, 1)
    updateHealthText()
    updateStoryEnemyXHud()

    for (let i = bullets.length - 1; i >= 0; i--) {
      bullets[i].dead = true
      bullets[i].destroy()
    }
    bullets.length = 0

    for (let i = enemies.length - 1; i >= 0; i--) {
      enemies[i].dead = true
      enemies[i].destroy()
    }
    enemies.length = 0
    aliveEnemyCount = 0

    for (let i = pickups.length - 1; i >= 0; i--) {
      pickups[i].dead = true
      pickups[i].destroy()
    }
    pickups.length = 0

    if (Array.isArray(savedState.enemies)) {
      for (const enemyState of savedState.enemies) {
        buildEnemyFromState(enemyState)
      }
    }
    if (Array.isArray(savedState.bullets)) {
      for (const bulletState of savedState.bullets) {
        buildBulletFromState(bulletState)
      }
    }
    if (Array.isArray(savedState.pickups)) {
      for (const pickupState of savedState.pickups) {
        buildPickupFromState(pickupState)
      }
    }

    if (storyDayTransitionPhase !== "none") {
      setStoryDayTransitionTexts(
        `${t("GUN", "DAY")} ${storyDay}`,
        storyDay === STORY_AUTO_AIM_UNLOCK_DAY
          ? t("NISAN KULLANILABILIR", "AUTO-AIM AVAILABLE")
          : ""
      )
      updateStoryStatusText(t("Yeni gun hazirlaniyor", "Preparing next day"))
    } else if (storyWaveAwaitingClear) {
      setStoryDayTransitionTexts("", "")
      updateStoryStatusText(t("Temizleniyor", "Clearing"))
    } else if (storyWaveTimer > 0) {
      setStoryDayTransitionTexts("", "")
      const secondsLeft = Math.max(0, Math.ceil(storyWaveTimer))
      updateStoryStatusText(`${t("Sure", "Time")}: ${secondsLeft}${t(" sn", "s")}`)
    } else {
      setStoryDayTransitionTexts("", "")
      updateStoryStatusText(t("Hazirlaniyor", "Preparing"))
    }

    return true
  }

  const applyPickup = (pickup) => {
    if (pickup.pickupType === "regen") {
      health = clamp(health + 20, 0, 100)
      addTopSignalPulse()
    } else if (pickup.pickupType === "upgrade") {
      addTopSignalPulse()

      if (hasUpgradeChoicesLeft()) {
        upgradePickupCount += 1

        const pickupCost = getUpgradePickupsRequired()
        if (!terminalOpen && upgradePickupCount >= pickupCost) {
          upgradePickupCount -= pickupCost
          openTerminal()
        }
      }
    } else if (pickup.pickupType === "chip") {
      if (!isStoryMode) {
        platinumChipCount = Math.min(PLATINUM_CHIP_COST, platinumChipCount + 1)
      }
    }

    playSfx("powerUp", {
      volume: 0.44,
      speed: pickup.pickupType === "upgrade" ? 1.08 : 1
    })
  }

  const updatePickups = (dt) => {
    const collectRadius = towerSize * 0.14
    for (let i = pickups.length - 1; i >= 0; i--) {
      const pickup = pickups[i]
      if (pickup.dead) {
        pickups.splice(i, 1)
        continue
      }

      const toTowerX = tower.pos.x - pickup.pos.x
      const toTowerY = tower.pos.y - pickup.pos.y
      const distToTowerSq = toTowerX * toTowerX + toTowerY * toTowerY
      const distToTower = Math.max(0.0001, Math.sqrt(distToTowerSq))
      const accel = 680 * dt

      pickup.vel.x += (toTowerX / distToTower) * accel
      pickup.vel.y += (toTowerY / distToTower) * accel
      const pickupSpeedSq = pickup.vel.x * pickup.vel.x + pickup.vel.y * pickup.vel.y
      const pickupSpeed = Math.sqrt(pickupSpeedSq)
      if (pickupSpeed > 620) {
        const speedScale = 620 / pickupSpeed
        pickup.vel.x *= speedScale
        pickup.vel.y *= speedScale
      }
      pickup.pos.x += pickup.vel.x * dt
      pickup.pos.y += pickup.vel.y * dt
      pickup.angle += pickup.spin * dt
      pickup.life -= dt

      const collectDist = pickup.hitRadius + collectRadius
      const collected = distToTowerSq <= collectDist * collectDist
      const out =
        pickup.life <= 0 ||
        pickup.pos.x < -120 ||
        pickup.pos.x > w + 120 ||
        pickup.pos.y < -120 ||
        pickup.pos.y > h + 120

      if (collected) {
        pickup.dead = true
        applyPickup(pickup)
        pickup.destroy()
        pickups.splice(i, 1)
      } else if (out) {
        pickup.dead = true
        pickup.destroy()
        pickups.splice(i, 1)
      }
    }
  }

  const closeGameplayOverlays = () => {
    if (joystickActive) {
      endJoystick()
    }

    if (pauseMenuOpen) {
      closePauseMenu()
    }
    if (pauseSettingsOpen) {
      closePauseSettings()
    }
  }

  const setOverlayButtonsDisabled = (disabled) => {
    const next = Boolean(disabled)
    if (reviveBtn && !reviveBtn.classList.contains("hidden")) {
      reviveBtn.disabled = next
    }
    if (tripleBtn && !tripleBtn.classList.contains("hidden")) {
      tripleBtn.disabled = next
    }
    if (!restartBtn.classList.contains("hidden")) {
      restartBtn.disabled = next
    }
    if (homeBtn && !homeBtn.classList.contains("hidden")) {
      homeBtn.disabled = next
    }
  }

  const updateAndGetBestScore = () => {
    const current = Math.max(0, Math.floor(score))
    if (isStoryMode) {
      if (current > bestScoreStory) {
        bestScoreStory = current
        saveBestScore("story", bestScoreStory)
      }
      return bestScoreStory
    }

    if (current > bestScoreEndless) {
      bestScoreEndless = current
      saveBestScore("endless", bestScoreEndless)
    }
    return bestScoreEndless
  }

  const buildDefeatOverlayMessage = (extra = "") => {
    const topBestScore = updateAndGetBestScore()

    if (isStoryMode) {
      const lines = [
        `${t("Skor", "Score")}: ${score}`,
        `${t("En Iyi", "Best")}: ${topBestScore}`,
        `${t("Gun", "Day")} ${storyDay}/${storyTotalDays}`,
        `${t("Dalga", "Wave")} ${storyWave}/${storyWavesPerDay}`
      ]
      if (extra) {
        lines.push(extra)
      }
      return lines.join("\n")
    }

    const lines = [
      `${t("Skor", "Score")}: ${score}`,
      `${t("En Iyi", "Best")}: ${topBestScore}`,
      `${t("Hayatta kalma", "Survival")}: ${elapsed.toFixed(1)} ${t("sn", "s")}`,
      `${t("Altin", "Gold")}: ${endlessRunCoinsEarned}`
    ]
    if (extra) {
      lines.push(extra)
    }
    return lines.join("\n")
  }

  const showDefeatOverlay = (extra = "") => {
    const canRevive = !reviveUsed && !tripleRewardClaimed
    const canTriple = !isStoryMode && !tripleRewardClaimed && endlessRunCoinsEarned > 0
    reviveOfferActive = canRevive
    tripleOfferActive = canTriple

    showOverlay(
      t("Sinyal Kesildi", "Signal Lost"),
      buildDefeatOverlayMessage(extra),
      true,
      "",
      true,
      {
        allowRevive: canRevive,
        allowTriple: canTriple,
        reviveLabel: t("Devam Et", "Continue"),
        tripleLabel: t("Altin x3", "Gold x3")
      }
    )
  }

  const continueFromAd = async () => {
    if (!gameOver || !reviveOfferActive || overlayAdActionBusy || tripleRewardClaimed) {
      return false
    }

    overlayAdActionBusy = true
    const previousLabel = reviveBtn ? reviveBtn.textContent : ""
    setOverlayButtonsDisabled(true)
    if (reviveBtn) {
      reviveBtn.textContent = t("Reklam...", "Ad...")
    }

    const rewarded = await showRewardedAd()
    if (!rewarded) {
      if (reviveBtn) {
        reviveBtn.textContent = previousLabel
      }
      setOverlayButtonsDisabled(false)
      overlayAdActionBusy = false
      return false
    }

    reviveUsed = true
    reviveOfferActive = false
    overlayAdActionBusy = false
    gameOver = false
    health = Math.max(health, REVIVE_RESTORE_HEALTH)
    reviveGraceTimer = REVIVE_GRACE_SECONDS
    healthVisualRatio = clamp(health / 100, 0, 1)
    updateHealthText()

    const pressureRadius = towerSize * 0.2
    for (let i = enemies.length - 1; i >= 0; i--) {
      const enemy = enemies[i]
      if (!enemy || enemy.dead) {
        continue
      }
      const pushRadius = enemy.hitRadius + pressureRadius
      if (pointRectDistanceSq(enemy.pos, towerHitbox) <= pushRadius * pushRadius) {
        removeEnemy(enemy, {
          withDeathFx: false,
          withScore: false
        })
      }
    }

    hideOverlay()
    return true
  }

  const claimTripleCoinsFromAd = async () => {
    if (isStoryMode || !gameOver || !tripleOfferActive || overlayAdActionBusy || tripleRewardClaimed) {
      return false
    }

    overlayAdActionBusy = true
    const previousLabel = tripleBtn ? tripleBtn.textContent : ""
    setOverlayButtonsDisabled(true)
    if (tripleBtn) {
      tripleBtn.textContent = t("Reklam...", "Ad...")
    }

    const rewarded = await showRewardedAd()
    if (!rewarded) {
      if (tripleBtn) {
        tripleBtn.textContent = previousLabel
      }
      setOverlayButtonsDisabled(false)
      overlayAdActionBusy = false
      return false
    }

    const bonusCoins = Math.max(0, Math.floor(endlessRunCoinsEarned * 2))
    if (bonusCoins > 0) {
      addEndlessCoins(bonusCoins)
      updateEndlessCoinHud()
    }
    tripleRewardClaimed = true
    tripleOfferActive = false
    reviveOfferActive = false
    overlayAdActionBusy = false

    showDefeatOverlay(`+${bonusCoins} ${t("Altin", "Gold")}`)
    return true
  }

  sceneRevive = continueFromAd
  sceneTripleCoins = claimTripleCoinsFromAd

  const completeStoryMode = async ({ finalLogPath = "", finalLogCaption = "" } = {}) => {
    if (gameOver) {
      return
    }

    if (finalLogPath) {
      await playStoryCutsceneLog(finalLogPath, finalLogCaption)
      if (gameOver) {
        return
      }
    }

    const topBestScore = updateAndGetBestScore()
    const firstCompletionRewardGranted = !hasClaimedStoryFirstCompleteReward()
    if (firstCompletionRewardGranted) {
      addEndlessCoins(STORY_FIRST_COMPLETE_REWARD_COINS)
      markStoryFirstCompleteRewardClaimed()
    }
    clearStoryProgress()
    clearStoryState()
    closeGameplayOverlays()
    gameOver = true
    overlayAdActionBusy = false
    reviveOfferActive = false
    tripleOfferActive = false

    showOverlay(
      t("Hikaye Tamamlandi", "Story Complete"),
      `${t("Skor", "Score")}: ${score}\n${t("En Iyi", "Best")}: ${topBestScore}\n${t("Sure", "Time")}: ${elapsed.toFixed(1)} ${t("sn", "s")}${firstCompletionRewardGranted ? `\n${t("Ilk Tamamlama Odulu", "First Completion Reward")}: +${STORY_FIRST_COMPLETE_REWARD_COINS} ${t("Altin", "Gold")}` : ""}`,
      true,
      "",
      true
    )
  }

  const beginStoryWave = () => {
    health = clamp(health + health * 0.2, 0, 100)
    healthVisualRatio = clamp(health / 100, 0, 1)
    updateHealthText()

    saveStoryProgress(storyDay, storyWave)
    storyWaveTimer = storyWaveDuration
    storyWaveAwaitingClear = false
    formationQueue = []
    formationSpawnTimer = 0
    formationBreakTimer = 0.16
    courierSpawnTimer = rand(1.7, 2.7)

    showStoryWaveBanner()
    updateStoryStatusText(`${t("Sure", "Time")}: ${storyWaveDuration}${t(" sn", "s")}`)
  }

  const advanceStoryWave = async () => {
    if (storyWave < storyWavesPerDay) {
      storyWave += 1
      storyWaveIntroTimer = 1.1
      storyWaveTimer = 0
      storyWaveAwaitingClear = false
      formationQueue = []
      formationSpawnTimer = 0
      formationBreakTimer = 0.65
      courierSpawnTimer = rand(3.6, 5)
      updateStoryStatusText(t("Hazirlaniyor", "Preparing"))
      return
    }

    storyWaveAwaitingClear = false
    const { day, daySucceeded } = captureStoryDayOutcome()

    if (day < storyTotalDays) {
      if (!storyNeutralChapterPlayed) {
        if (daySucceeded) {
          await playStoryCutsceneLog(getStoryDayGoodLogPath(day), `${t("Gun", "Day")} ${day}`)
        } else {
          storyNeutralChapterPlayed = true
          const neutralPath = day === 1 ? STORY_NEUTRAL_1_LOG_PATH : STORY_NEUTRAL_ALL_LOG_PATH
          await playStoryCutsceneLog(neutralPath, `${t("Gun", "Day")} ${day}`)
        }
      }

      if (gameOver) {
        return
      }

      storyDay = day + 1
      storyWave = 1
      resetStoryProgressionForNewDay()
      startStoryDayTransition()
      return
    }

    await completeStoryMode({
      finalLogPath: resolveStoryFinalLogPath(),
      finalLogCaption: t("Final", "Final")
    })
  }

  const runFormationSpawning = (dt, canSpawnMore, onSpawn) => {
    if (formationQueue.length > 0) {
      formationSpawnTimer -= dt

      if (formationSpawnTimer <= 0 && canSpawnMore()) {
        createAttacker(formationQueue.shift())
        onSpawn()

        const timePressure = getTimePressure()
        const powerTierForSpawn = isStoryMode ? getPowerTier() : getEndlessSpawnPowerTier()
        formationSpawnTimer = clamp(0.24 - powerTierForSpawn * 0.013 - timePressure * 0.03, 0.05, 0.24)

        if (formationQueue.length === 0) {
          formationBreakTimer = clamp(1.18 - powerTierForSpawn * 0.09 - timePressure * 0.18, 0.2, 1.18)
        }
      }
    } else if (canSpawnMore()) {
      formationBreakTimer -= dt
      if (formationBreakTimer <= 0) {
        queueFormation()
        formationSpawnTimer = 0
      }
    }
  }

  const runEndlessSpawning = (dt) => {
    if (enemy0SpawnFreezeTimer > 0) {
      enemy0SpawnFreezeTimer = Math.max(0, enemy0SpawnFreezeTimer - dt)
      return
    }

    if (enemy0Wave?.active) {
      return
    }

    runFormationSpawning(dt, () => canSpawnMoreEnemies(), () => {})

    courierSpawnTimer -= dt
    if (courierSpawnTimer <= 0) {
      if (canSpawnMoreEnemies()) {
        if (Math.random() < getEnemy0SpawnChance()) {
          createEnemy0()
        } else {
          createCourier()
        }
      }
      const minutesElapsed = endlessDifficultyElapsed / 60
      const accelMinutes = Math.max(0, minutesElapsed)
      const minuteBonus = Math.min(1.2, accelMinutes * 0.24)
      const baseInterval = 5.2 - getTimePressure() * 0.45
      courierSpawnTimer = clamp(baseInterval - minuteBonus, 0.95, 5.2)
    }
  }

  const runStorySpawning = (dt) => {
    if (storyDayTransitionPhase !== "none") {
      return
    }

    if (storyWaveAwaitingClear) {
      const aliveEnemies = countAliveEnemies()
      if (aliveEnemies <= 0) {
        storyWaveAwaitingClear = false
        void advanceStoryWave()
      } else {
        updateStoryStatusText(`${t("Temizleniyor", "Clearing")}: ${aliveEnemies}`)
      }
      return
    }

    if (storyWaveTimer <= 0) {
      storyWaveIntroTimer -= dt
      if (storyWaveIntroTimer <= 0) {
        beginStoryWave()
      }
      return
    }

    storyWaveTimer = Math.max(0, storyWaveTimer - dt)

    let enemy0FlowBlocked = Boolean(enemy0Wave?.active)
    if (enemy0SpawnFreezeTimer > 0) {
      enemy0SpawnFreezeTimer = Math.max(0, enemy0SpawnFreezeTimer - dt)
      enemy0FlowBlocked = true
    }

    if (!enemy0FlowBlocked) {
      runFormationSpawning(dt, () => canSpawnMoreEnemies(), () => {})

      courierSpawnTimer -= dt
      if (courierSpawnTimer <= 0) {
        if (canSpawnMoreEnemies()) {
          if (Math.random() < getEnemy0SpawnChance()) {
            createEnemy0()
          } else {
            createCourier()
          }
        }
        courierSpawnTimer = clamp(4.6 - getTimePressure() * 1.25, 1.6, 4.6)
      }
    }

    const secondsLeft = Math.max(0, Math.ceil(storyWaveTimer))
    updateStoryStatusText(`${t("Sure", "Time")}: ${secondsLeft}${t(" sn", "s")}`)

    if (storyWaveTimer <= 0) {
      storyWaveAwaitingClear = true
      formationQueue = []
      formationSpawnTimer = 0
      formationBreakTimer = 0.65
      courierSpawnTimer = rand(3.2, 4.8)
      updateStoryStatusText(t("Temizleniyor", "Clearing"))
      return
    }
  }

  const endGame = () => {
    if (gameOver) {
      return
    }

    closeGameplayOverlays()
    gameOver = true
    overlayAdActionBusy = false
    reviveOfferActive = false
    tripleOfferActive = false

    const finishDefeatFlow = async () => {
      if (isStoryMode) {
        const badLogPath = storyDay >= storyTotalDays ? STORY_FINAL_BAD_LOG_PATH : getStoryDayBadLogPath(storyDay)
        await playStoryCutsceneLog(badLogPath, `${t("Gun", "Day")} ${storyDay}`)
      } else {
        const interstitialElapsedSeconds = Math.max(0, (Date.now() - interstitialStartedAtMs) / 1000)
        const shouldShowInterstitial =
          !interstitialShownForRun &&
          interstitialElapsedSeconds >= INTERSTITIAL_FIRST_DEATH_DELAY_SECONDS

        if (shouldShowInterstitial) {
          interstitialShownForRun = true
          await showInterstitialAd()
        }
      }
      if (!gameOver) {
        return
      }
      showDefeatOverlay()
    }

    void finishDefeatFlow()
  }

  sceneRestart = () => {
    hideOverlay()
    hideStoryLog()
    overlayAdActionBusy = false
    reviveOfferActive = false
    tripleOfferActive = false
    scoreValue.textContent = "0"
    if (isStoryMode) {
      clearStoryProgress()
      clearStoryState()
      k.go("arena", {
        mode: "story",
        storyDay: 1,
        storyWave: 1
      })
      return
    }

    k.go("arena")
  }

  const updateGun = () => {
    const storyAutoAimUnlocked = !isStoryMode || storyDay >= STORY_AUTO_AIM_UNLOCK_DAY
    const autoAimActive = autoAimEnabled && storyAutoAimUnlocked

    if (pointerActive) {
      baseGunAngle = Math.atan2(pointerPos.y - pivot.y, pointerPos.x - pivot.x)
    } else if (autoAimActive && enemies.length > 0) {
      let nearestThreat = null
      let nearestThreatDistSq = Number.POSITIVE_INFINITY
      let nearestAny = null
      let nearestAnyDistSq = Number.POSITIVE_INFINITY

      for (const enemy of enemies) {
        if (enemy.dead) {
          continue
        }
        if (!isEnemyTargetableByAim(enemy)) {
          continue
        }

        const dSq = distanceSq(enemy.pos, pivot)
        if (enemy.kind !== "courier" && enemy.kind !== "enemy0" && dSq < nearestThreatDistSq) {
          nearestThreatDistSq = dSq
          nearestThreat = enemy
        }
        if (dSq < nearestAnyDistSq) {
          nearestAnyDistSq = dSq
          nearestAny = enemy
        }
      }

      const target = nearestThreat ?? nearestAny
      if (target) {
        baseGunAngle = Math.atan2(target.pos.y - pivot.y, target.pos.x - pivot.x)
      }
    }

    rebuildGunGeometryCache()

    for (let i = 0; i < gunNodes.length; i++) {
      const node = gunNodes[i]
      const angle = activeGunAngles[i] ?? baseGunAngle
      const center = activeGunCenters[i]
      node.pos.x = center.x
      node.pos.y = center.y
      node.angle = angle * (180 / Math.PI)
    }
  }

  const updateBullets = (dt) => {
    for (let i = bullets.length - 1; i >= 0; i--) {
      const bullet = bullets[i]

      if (bullet.dead) {
        bullets.splice(i, 1)
        continue
      }

      const moveStep = bullet.speed * dt
      bullet.pos.x += bullet.dir.x * moveStep
      bullet.pos.y += bullet.dir.y * moveStep
      bullet.life -= dt

      const out =
        bullet.life <= 0 ||
        bullet.pos.x < -80 ||
        bullet.pos.x > w + 80 ||
        bullet.pos.y < -80 ||
        bullet.pos.y > h + 80

      if (out) {
        bullet.dead = true
        bullet.destroy()
        bullets.splice(i, 1)
      }
    }
  }

  const updateEnemies = (dt) => {
    const barrierActive = barrierTimer > 0
    const barrierHitRadius = barrierRing.radius
    for (let i = enemies.length - 1; i >= 0; i--) {
      const enemy = enemies[i]

      if (enemy.dead) {
        enemies.splice(i, 1)
        continue
      }

      if (enemy.kind === "courier" || enemy.kind === "enemy0") {
        const enemyMoveStep = enemy.speed * dt
        enemy.pos.x += enemy.dir.x * enemyMoveStep
        enemy.pos.y += enemy.dir.y * enemyMoveStep
        enemy.saberTick = Math.max(0, (enemy.saberTick ?? 0) - dt)

        if (enemy.kind === "enemy0" || enemy.kind === "courier") {
          enemy.frameFlipTimer = Math.max(
            0,
            (enemy.frameFlipTimer ?? rand(enemy.kind === "enemy0" ? 0.06 : 0.08, 0.14)) - dt
          )
          if (enemy.frameFlipTimer <= 0) {
            enemy.frameFlipTimer = rand(enemy.kind === "enemy0" ? 0.06 : 0.08, 0.14)
            enemy.angle = getNextEnemyFrameAngle(enemy)
          }
        }

        if (saberHitZones.length > 0 && enemy.saberTick <= 0) {
          for (const zone of saberHitZones) {
            const hitRadius = zone.radius + enemy.hitRadius
            if (distanceSq(enemy.pos, zone.pos) <= hitRadius * hitRadius) {
              enemy.saberTick = 0.18
              const died = damageEnemy(enemy, getSaberDamage(), {
                minDamage: 0.45,
                hitFlash: 0.1,
                courierDropOnKill: true
              })
              if (died) {
                break
              }
            }
          }
        }
        if (enemy.dead) {
          continue
        }

        const isOut =
          enemy.pos.x < -140 ||
          enemy.pos.x > w + 140 ||
          enemy.pos.y < -140 ||
          enemy.pos.y > h + 140

        if (isOut) {
          removeEnemy(enemy, {
            withDeathFx: false,
            withScore: false
          })
        }

        continue
      }

      const toTowerX = pivot.x - enemy.pos.x
      const toTowerY = pivot.y - enemy.pos.y
      const len = Math.max(0.0001, Math.sqrt(toTowerX * toTowerX + toTowerY * toTowerY))
      const dirX = toTowerX / len
      const dirY = toTowerY / len

      const enemyMoveStep = enemy.speed * dt
      enemy.pos.x += dirX * enemyMoveStep
      enemy.pos.y += dirY * enemyMoveStep
      enemy.saberTick = Math.max(0, (enemy.saberTick ?? 0) - dt)

      if (saberHitZones.length > 0 && enemy.saberTick <= 0) {
        for (const zone of saberHitZones) {
          const hitRadius = zone.radius + enemy.hitRadius
          if (distanceSq(enemy.pos, zone.pos) <= hitRadius * hitRadius) {
            enemy.saberTick = 0.18
            const died = damageEnemy(enemy, getSaberDamage(), {
              minDamage: 0.45,
              hitFlash: 0.1,
              courierDropOnKill: true
            })
            if (died) {
              break
            }
          }
        }
      }
      if (enemy.dead) {
        continue
      }

      if (enemy.hitFlash > 0) {
        enemy.hitFlash = Math.max(0, enemy.hitFlash - dt)
        enemy.color = k.rgb(255, 136, 136)
        enemy.opacity = 0.76 + (enemy.hitFlash / 0.08) * 0.24
      } else {
        enemy.color = k.rgb(enemy.baseTint[0], enemy.baseTint[1], enemy.baseTint[2])
        enemy.opacity = 1
      }

      enemy.frameFlipTimer -= dt
      if (enemy.frameFlipTimer <= 0) {
        enemy.frameFlipTimer =
          enemy.kind === "enemy1"
            ? rand(0.08, 0.18)
            : enemy.kind === "enemyx"
              ? rand(0.06, 0.14)
              : rand(0.05, 0.14)
        enemy.angle = getNextEnemyFrameAngle(enemy)
      }

      if (barrierActive) {
        const barrierTouchRadius = barrierHitRadius + enemy.hitRadius * 0.55
        const insideBarrier = distanceSq(enemy.pos, pivot) <= barrierTouchRadius * barrierTouchRadius
        if (insideBarrier) {
          enemy.barrierTick -= dt

          if (enemy.barrierTick <= 0) {
            enemy.barrierTick = 0.26
            const died = damageEnemy(enemy, getBarrierDamage() * getWeaponDamageMultiplier(), {
              minDamage: 1,
              hitFlash: 0.06
            })
            if (died) {
              continue
            }
          }
        } else {
          enemy.barrierTick = Math.max(0, enemy.barrierTick - dt)
        }
      }

      const gunTouchRadius = gunGuardRadius + enemy.hitRadius
      const gunTouchRadiusSq = gunTouchRadius * gunTouchRadius
      let touchesGun = false
      for (let gunIndex = 0; gunIndex < activeGunTips.length; gunIndex++) {
        if (pointSegmentDistanceSq(enemy.pos, activeGunGuardStarts[gunIndex], activeGunTips[gunIndex]) <= gunTouchRadiusSq) {
          touchesGun = true
          break
        }
      }
      const towerTouchRadiusSq = enemy.hitRadius * enemy.hitRadius
      const touchesTower = pointRectDistanceSq(enemy.pos, towerHitbox) <= towerTouchRadiusSq

      if (touchesGun || touchesTower) {
        if (touchesGun) {
          removeEnemy(enemy)
        } else {
          if (reviveGraceTimer > 0) {
            removeEnemy(enemy, {
              withDeathFx: false,
              withScore: false
            })
            continue
          }
          removeEnemy(enemy, {
            withDeathFx: false,
            withScore: false
          })
          health = clamp(health - enemy.damage, 0, 100)
          const towerContact = pointRectDistance(enemy.pos, towerHitbox)
          addTowerHit(
            towerContact.closest,
            towerSize * (enemy.kind === "enemy1" ? 0.5 : enemy.kind === "enemyx" ? 0.46 : 0.42)
          )

          if (enemy.kind === "enemyx") {
            if (isStoryMode) {
              storyEnemyXHitCount += 1
              updateStoryEnemyXHud()
            }
            addTopSignalPulse()
          }

          if (health <= 0) {
            endGame()
            return
          }
        }
      }
    }
  }

  const resolveHits = () => {
    for (let b = bullets.length - 1; b >= 0; b--) {
      const bullet = bullets[b]
      if (bullet.dead) {
        continue
      }

      let hitEnemy = null

      for (let e = enemies.length - 1; e >= 0; e--) {
        const enemy = enemies[e]
        if (enemy.dead || !isEnemyOnScreen(enemy)) {
          continue
        }

        const hitRadius = bullet.hitRadius + enemy.hitRadius
        if (distanceSq(bullet.pos, enemy.pos) <= hitRadius * hitRadius) {
          hitEnemy = enemy
          break
        }
      }

      if (hitEnemy) {
        bullet.dead = true
        bullet.destroy()
        bullets.splice(b, 1)
        damageEnemy(hitEnemy, bullet.damage, {
          minDamage: 0.35,
          hitFlash: 0.08,
          courierDropOnKill: true
        })
      }
    }
  }

  const updateBarrier = (dt) => {
    if (upgradeShieldTier <= 0) {
      barrierTimer = 0
      barrierCooldownTimer = 0
      barrierRing.radius = barrierRadius
      barrierRing.ringOpacity = 0
      return
    }

    if (barrierTimer > 0) {
      barrierTimer = Math.max(0, barrierTimer - dt)
      if (barrierTimer <= 0) {
        barrierCooldownTimer = 10
      }

      if (upgradeShieldTier >= 3) {
        const activeDuration = Math.max(0.001, getBarrierDuration())
        const rawProgress = 1 - clamp(barrierTimer / activeDuration, 0, 1)
        barrierRing.radius = barrierRadius + (barrierExpandedRadius - barrierRadius) * rawProgress
      } else {
        barrierRing.radius = barrierRadius
      }

      const pulse = (Math.sin(elapsed * 18) + 1) * 0.5
      barrierRing.ringOpacity = clamp(0.32 + pulse * 0.26, 0, 1)
      barrierRing.ringColor =
        upgradeShieldTier >= 2 ? k.rgb(120, 255, 120) : k.rgb(80, 255, 210)
      barrierRing.ringWidth = towerSize * (0.019 + pulse * 0.007)
    } else {
      barrierRing.radius = barrierRadius
      barrierRing.ringOpacity = 0
      barrierRing.ringWidth = towerSize * 0.02

      barrierCooldownTimer = Math.max(0, barrierCooldownTimer - dt)
      if (barrierCooldownTimer <= 0) {
        barrierTimer = getBarrierDuration()
      }
    }
  }

  if (isStoryMode && storyResume && incomingStoryState) {
    restoreStoryState(incomingStoryState)
  }

  k.onUpdate(() => {
    const dt = k.dt()
    updatePlatinumChipHud()

    if (gameOver) {
      return
    }

    if (isStoryMode && !storyCutsceneActive) {
      storyStateSaveTimer -= dt
      if (storyStateSaveTimer <= 0) {
        persistStoryState()
        storyStateSaveTimer = 0.45
      }
    }

    if (isStoryMode && updateStoryIntroTransition(dt)) {
      return
    }

    if (isStoryMode && updateStoryDayTransition(dt)) {
      return
    }

    if (isStoryMode && storyCutsceneActive) {
      return
    }

    if (terminalOpen) {
      updateGun()
      updateBarrier(0)
      updateDroneSystems(0)
      return
    }

    if (pauseMenuOpen || pauseSettingsOpen) {
      return
    }

    elapsed += dt
    if (reviveGraceTimer > 0) {
      reviveGraceTimer = Math.max(0, reviveGraceTimer - dt)
    }
    if (!isStoryMode && platinumChipPowerTimer > 0) {
      platinumChipPowerTimer = Math.max(0, platinumChipPowerTimer - dt)
      updatePlatinumChipHud()
    } else if (!isStoryMode) {
      endlessDifficultyElapsed += dt
    }

    updateGun()
    updateDroneSystems(dt)

    fireTimer -= dt
    if (fireTimer <= 0) {
      createBullet()
      fireTimer = clamp(0.22 - elapsed * 0.0009 - weaponLevel * 0.012, 0.085, 0.22)
    }

    if (isStoryMode) {
      runStorySpawning(dt)
    } else {
      runEndlessSpawning(dt)
    }

    updateBarrier(dt)
    updateBullets(dt)
    updateEnemies(dt)
    updatePickups(dt)
    resolveHits()
    updateEnemy0Wave(dt)

    const ratio = clamp(health / 100, 0, 1)
    const ease = clamp(dt * 10, 0, 1)
    healthVisualRatio += (ratio - healthVisualRatio) * ease

    healthFillBack.opacity = 0.62 + (1 - healthVisualRatio) * 0.28
    setNodeScale(healthFillMain, healthVisualRatio, 1)
    setNodeScale(healthFillGlow, healthVisualRatio, 1)
    healthFillGlow.opacity = (0.24 + (Math.sin(elapsed * 10) + 1) * 0.12) * (healthVisualRatio > 0 ? 1 : 0)
    updateHealthText()
  })
})

if (reviveBtn) {
  reviveBtn.addEventListener("click", async () => {
    if (typeof sceneRevive === "function") {
      await sceneRevive()
    }
  })
}

if (tripleBtn) {
  tripleBtn.addEventListener("click", async () => {
    if (typeof sceneTripleCoins === "function") {
      await sceneTripleCoins()
    }
  })
}

restartBtn.addEventListener("click", () => {
  if (sceneRestart) {
    sceneRestart()
  }
})

if (homeBtn) {
  homeBtn.addEventListener("click", () => {
    if (sceneGoHome) {
      sceneGoHome()
      return
    }

    hideOverlay()
    k.go("menu")
  })
}

const init = async () => {
  hud.classList.add("hidden")
  if (gameCanvas) {
    gameCanvas.style.visibility = "hidden"
  }
  showOverlay(
    "The Last Signal",
    t("Kaboom sahnesi yukleniyor...", "Loading Kaboom scene..."),
    false,
    `assets/icon.png?v=${ASSET_REV}`
  )
  showOverlayProgress()
  setOverlayProgress(0)

  try {
    await loadAssets((ratio) => {
      setOverlayProgress(ratio)
    })
    setOverlayProgress(1)
  } catch (error) {
    if (gameCanvas) {
      gameCanvas.style.visibility = "visible"
    }
    const message = error instanceof Error ? error.message : "Bilinmeyen yukleme hatasi"
    hideOverlayProgress()
    showOverlay(t("Yukleme Hatasi", "Loading Error"), message, false)
    throw error
  }

  hideOverlayProgress()
  hideOverlay()
  if (gameCanvas) {
    gameCanvas.style.visibility = "visible"
  }
  k.go("menu")
}

init()


