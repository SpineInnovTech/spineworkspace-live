"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { motion, AnimatePresence } from "motion/react"
import { X, ChevronUp, Search, Maximize2, Database, Brain, BookOpen, Activity, Zap, CheckSquare, Settings, Shield, BarChart3, Users, Bot, MessageSquare, SearchIcon, FileText, GitBranch, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { SpinePanel } from "@/components/cognitive/panels/spine-panel"
import { useAuth } from "@/components/auth/auth-provider"
import { FadeIn, StaggerChildren, StaggerItem, SlideUp } from "@/components/motion"

// L2 Surface Types (14 cognitive surfaces)
type L2Surface = "spine" | "context" | "knowledge" | "evidence" | "signals" | "think" | "act" | "govern" | "adjust" | "audit" | "agent" | "twin" | "chat" | "search"

// Drawer State Machine (Canonical)
type DrawerState = "CLOSED" | "OPENING" | "OPEN_ACTIVE" | "SWITCHING" | "SYNCING" | "FROZEN" | "CLOSING"

// Height states per spec: 32px, 68vh, 88vh, 100vh
type DrawerHeight = "collapsed" | "standard" | "deep" | "fullscreen"

// User cognitive mode
type CognitiveMode = "operator" | "analyst" | "architect"

// Context types
type ContextType = "entity" | "approval" | "situation" | "timeline" | "search"

// Flow types
type FlowType = "A" | "B" | "C"

interface DrawerContext {
  state: DrawerState
  height: DrawerHeight
  surface: L2Surface
  mode: CognitiveMode
  contextId: string | null
  contextType: ContextType | null
  isOpen: boolean
  isFrozen: boolean
  openDrawer: (params: OpenDrawerParams) => void
  closeDrawer: () => void
  switchSurface: (surface: L2Surface) => void
  setHeight: (height: DrawerHeight) => void
  syncDrawer: (reason: SyncReason) => void
  freezeDrawer: (reason: FreezeReason) => void
}

interface OpenDrawerParams {
  trigger: 'keyboard' | 'ui_click' | 'system'
  contextType: ContextType
  contextId: string
  requestedSurface?: L2Surface
  userMode?: CognitiveMode
}

type SyncReason = 'interval' | 'manual' | 'context_update' | 'flow_update' | 'approval_state_change'
type FreezeReason = 'approval_generation' | 'approval_open' | 'audit_capture' | 'export' | 'replay_checkpoint'

const L2Context = createContext<DrawerContext | undefined>(undefined)

export function useL2Drawer() {
  const context = useContext(L2Context)
  if (!context) throw new Error("useL2Drawer must be used within L2DrawerProvider")
  return context
}

// Animation variants for Framer Motion
const drawerVariants = {
  collapsed: { height: 32, opacity: 1 },
  standard: { height: "68vh", opacity: 1 },
  deep: { height: "88vh", opacity: 1 },
  fullscreen: { height: "100vh", opacity: 1 },
}

const surfaceTabVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
}

const contentVariants = {
  hidden: { opacity: 0, x: 20 },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 },
}

export function L2DrawerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DrawerState>("CLOSED")
  const [height, setHeight] = useState<DrawerHeight>("standard")
  const [surface, setSurface] = useState<L2Surface>("chat")
  const [mode, setMode] = useState<CognitiveMode>("operator")
  const [contextId, setContextId] = useState<string | null>(null)
  const [contextType, setContextType] = useState<ContextType | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [isFrozen, setIsFrozen] = useState(false)

  // Keyboard shortcut ⌘J
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'j') {
        e.preventDefault()
        if (isOpen) {
          closeDrawer()
        } else {
          openDrawer({
            trigger: 'keyboard',
            contextType: 'entity',
            contextId: 'current-page',
          })
        }
      }
      // ESC to close
      if (e.key === 'Escape' && isOpen) {
        closeDrawer()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  const openDrawer = (params: OpenDrawerParams) => {
    setState("OPENING")
    setContextId(params.contextId)
    setContextType(params.contextType)
    if (params.requestedSurface) setSurface(params.requestedSurface)
    if (params.userMode) setMode(params.userMode)
    
    // Latency target: Open shell < 80ms
    setTimeout(() => {
      setState("OPEN_ACTIVE")
      setIsOpen(true)
    }, 60)
  }

  const closeDrawer = () => {
    setState("CLOSING")
    // Motion spec: 220ms
    setTimeout(() => {
      setState("CLOSED")
      setIsOpen(false)
    }, 220)
  }

  const switchSurface = (newSurface: L2Surface) => {
    setState("SWITCHING")
    // Performance target: Hot surface < 120ms
    setTimeout(() => {
      setSurface(newSurface)
      setState("OPEN_ACTIVE")
    }, 100)
  }

  const syncDrawer = (reason: SyncReason) => {
    if (isFrozen) {
      console.log("[v0] Sync forbidden: Drawer is frozen")
      return
    }
    setState("SYNCING")
    // Tier 1 metadata sync < 80ms
    setTimeout(() => {
      setState("OPEN_ACTIVE")
      console.log("[v0] Drawer synced:", reason)
    }, 70)
  }

  const freezeDrawer = (reason: FreezeReason) => {
    setIsFrozen(true)
    setState("FROZEN")
    console.log("[v0] Drawer frozen:", reason)
  }

  return (
    <L2Context.Provider value={{
      state,
      height,
      surface,
      mode,
      contextId,
      contextType,
      isOpen,
      isFrozen,
      openDrawer,
      closeDrawer,
      switchSurface,
      setHeight,
      syncDrawer,
      freezeDrawer
    }}>
      {children}
      
      {/* L2 Drawer - Z-Index 900 per spec with Framer Motion */}
      <motion.div
        className="fixed bottom-0 left-0 right-0 bg-white"
        style={{ zIndex: 900 }}
        initial="collapsed"
        animate={isOpen ? height : "collapsed"}
        variants={drawerVariants}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 30,
          mass: 0.8,
        }}
      >
        {/* Shadow overlay that appears when drawer opens */}
        <motion.div
          className="absolute -top-4 left-0 right-0 h-4 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: isOpen ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          style={{
            background: "linear-gradient(to top, rgba(0,0,0,0.08) 0%, transparent 100%)",
          }}
        />

        {/* Collapsed Bar (32px) - Passive awareness */}
        <AnimatePresence>
          {!isOpen && (
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              onClick={() => openDrawer({ trigger: 'ui_click', contextType: 'entity', contextId: 'current' })}
              className="w-full h-8 flex items-center justify-center gap-2 bg-[#2F3E5F] text-white hover:bg-[#3d4f6f] text-sm font-medium"
              style={{ borderTopLeftRadius: "20px", borderTopRightRadius: "20px" }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Brain className="w-4 h-4" />
              <span>Cognitive Layer (⌘J)</span>
              <motion.div
                animate={{ y: [0, -2, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                <ChevronUp className="w-3 h-3" />
              </motion.div>
            </motion.button>
          )}
        </AnimatePresence>

        {/* Full Drawer */}
        <AnimatePresence mode="wait">
          {isOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col h-full"
            >
              {/* Header (64px fixed per spec) - Z-920 */}
              <FadeIn delay={0.1} duration={0.4}>
                <div 
                  className="h-16 flex items-center justify-between shrink-0 border-b border-gray-200"
                  style={{ paddingLeft: "32px", paddingRight: "32px" }}
                >
                  <div className="flex items-center gap-3">
                    <motion.div 
                      className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center"
                      whileHover={{ scale: 1.05, rotate: 5 }}
                      transition={{ type: "spring", stiffness: 400 }}
                    >
                      <Database className="w-5 h-5 text-indigo-600" />
                    </motion.div>
                    <div>
                      <h2 className="text-lg font-semibold leading-6" style={{ fontFamily: 'Sora, sans-serif' }}>
                        Cognitive Intelligence
                      </h2>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Badge variant="secondary" className="text-xs">
                          {contextType || 'entity'}
                        </Badge>
                        {isFrozen && (
                          <Badge className="text-xs bg-amber-100 text-amber-800 border-amber-200">
                            Frozen
                          </Badge>
                        )}
                        <span className="text-xs text-gray-500">State: {state}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Input
                      placeholder="Surface search..."
                      className="w-48 h-8 text-xs"
                      onChange={() => {}}
                    />
                    
                    {/* Height Controls */}
                    <div className="flex items-center gap-1">
                      {(['standard', 'deep', 'fullscreen'] as const).map((h) => (
                        <motion.button
                          key={h}
                          onClick={() => setHeight(h)}
                          className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                            height === h 
                              ? 'bg-indigo-100 text-indigo-700' 
                              : 'text-gray-500 hover:bg-gray-100'
                          }`}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {h === 'standard' && '68vh'}
                          {h === 'deep' && '88vh'}
                          {h === 'fullscreen' && '100vh'}
                        </motion.button>
                      ))}
                    </div>

                    <motion.button
                      onClick={closeDrawer}
                      className="p-2 rounded-lg hover:bg-gray-100"
                      whileHover={{ scale: 1.1, rotate: 90 }}
                      whileTap={{ scale: 0.9 }}
                      transition={{ type: "spring", stiffness: 400 }}
                    >
                      <X className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              </FadeIn>

              {/* Surface Navigation - Z-910 */}
              <StaggerChildren stagger={0.05} className="shrink-0 border-b border-gray-200">
                <div style={{ paddingLeft: "32px", paddingRight: "32px" }}>
                  <div className="flex items-center gap-1 py-2">
                    {([
                      { id: 'chat', icon: MessageSquare, label: 'Chat' },
                      { id: 'spine', icon: Database, label: 'Spine' },
                      { id: 'context', icon: FileText, label: 'Context' },
                      { id: 'knowledge', icon: BookOpen, label: 'Knowledge' },
                      { id: 'signals', icon: Activity, label: 'Signals' },
                      { id: 'evidence', icon: Shield, label: 'Evidence' },
                    ] as const).map((s) => {
                      const Icon = s.icon
                      const isActive = surface === s.id
                      return (
                        <StaggerItem key={s.id}>
                          <motion.button
                            onClick={() => switchSurface(s.id as L2Surface)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                              isActive
                                ? 'bg-indigo-100 text-indigo-700'
                                : 'text-gray-600 hover:bg-gray-100'
                            }`}
                            whileHover={{ scale: 1.02, y: -2 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <Icon className="w-4 h-4" />
                            <span className="hidden sm:inline">{s.label}</span>
                          </motion.button>
                        </StaggerItem>
                      )
                    })}
                  </div>
                </div>
              </StaggerChildren>

              {/* Surface Content - Z-905 */}
              <div className="flex-1 overflow-hidden relative" style={{ zIndex: 905 }}>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={surface}
                    variants={contentVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className="h-full"
                  >
                    <ScrollArea className="h-full">
                      <div style={{ padding: "24px 32px" }}>
                        {/* Surface Header */}
                        <div className="mb-6">
                          <h3 className="text-xl font-semibold capitalize" style={{ fontFamily: 'Sora, sans-serif' }}>
                            {surface} Surface
                          </h3>
                          <p className="text-sm text-gray-500 mt-1">
                            Context: {contextId} · Mode: {mode} · Flow: All flows
                          </p>
                        </div>

                        {/* Surface Content */}
                        {surface === 'spine' && <SpinePanel />}
                        {surface === 'chat' && <ChatSurface />}
                        {surface === 'context' && <ContextSurface />}
                        {surface === 'knowledge' && <KnowledgeSurface />}
                        {surface === 'signals' && <SignalsSurface />}
                        {surface === 'evidence' && <EvidenceSurface />}
                      </div>
                    </ScrollArea>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Status Bar - Z-900 */}
              <SlideUp delay={0.2}>
                <div 
                  className="h-8 flex items-center justify-between shrink-0 border-t border-gray-200 bg-gray-50"
                  style={{ paddingLeft: "32px", paddingRight: "32px" }}
                >
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <div className={`w-2 h-2 rounded-full ${isFrozen ? 'bg-amber-400' : 'bg-green-400'}`} />
                      {isFrozen ? 'Frozen' : 'Active'}
                    </span>
                    <span>Context: {contextId}</span>
                    <span>Surface: {surface}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <motion.button
                      onClick={() => freezeDrawer('approval_generation')}
                      disabled={isFrozen}
                      className="px-2 py-1 rounded text-xs font-medium bg-amber-100 text-amber-700 disabled:opacity-50"
                      whileHover={{ scale: isFrozen ? 1 : 1.05 }}
                      whileTap={{ scale: isFrozen ? 1 : 0.95 }}
                    >
                      Freeze
                    </motion.button>
                    <motion.button
                      onClick={() => syncDrawer('manual')}
                      disabled={isFrozen}
                      className="px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-700 disabled:opacity-50"
                      whileHover={{ scale: isFrozen ? 1 : 1.05 }}
                      whileTap={{ scale: isFrozen ? 1 : 0.95 }}
                    >
                      Sync
                    </motion.button>
                  </div>
                </div>
              </SlideUp>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </L2Context.Provider>
  )
}

// Surface Components
function ChatSurface() {
  const [messages, setMessages] = useState([
    { id: 1, role: 'system', content: 'Cognitive Layer activated. How can I assist you today?' },
  ])
  const [input, setInput] = useState('')

  const handleSend = () => {
    if (!input.trim()) return
    setMessages(prev => [...prev, { id: Date.now(), role: 'user', content: input }])
    setInput('')
    // Simulate response
    setTimeout(() => {
      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'assistant', content: 'Processing your request through the cognitive engine...' }])
    }, 1000)
  }

  return (
    <StaggerChildren stagger={0.1} className="space-y-4">
      {messages.map((msg, idx) => (
        <StaggerItem key={msg.id}>
          <motion.div
            initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              msg.role === 'user' ? 'bg-indigo-100' : 'bg-gray-100'
            }`}>
              {msg.role === 'user' ? <Users className="w-4 h-4 text-indigo-600" /> : <Bot className="w-4 h-4 text-gray-600" />}
            </div>
            <div className={`flex-1 max-w-[80%] p-3 rounded-lg ${
              msg.role === 'user' ? 'bg-indigo-50 text-right' : 'bg-gray-50'
            }`}>
              <p className="text-sm">{msg.content}</p>
            </div>
          </motion.div>
        </StaggerItem>
      ))}
      
      <StaggerItem>
        <div className="flex gap-2 mt-4">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your message..."
            className="flex-1"
          />
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button onClick={handleSend} size="icon">
              <Send className="w-4 h-4" />
            </Button>
          </motion.div>
        </div>
      </StaggerItem>
    </StaggerChildren>
  )
}

function ContextSurface() {
  return (
    <StaggerChildren stagger={0.08} className="grid grid-cols-2 gap-4">
      {[
        { title: 'Entity Context', desc: 'Current entity relationships and state', icon: FileText },
        { title: 'Timeline Context', desc: 'Historical events and changes', icon: Activity },
        { title: 'User Context', desc: 'Active user preferences and history', icon: Users },
        { title: 'System Context', desc: 'System state and configuration', icon: Settings },
      ].map((item) => {
        const Icon = item.icon
        return (
          <StaggerItem key={item.title}>
            <motion.div
              className="p-4 rounded-lg border border-gray-200 hover:border-indigo-300 transition-colors cursor-pointer bg-white"
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h4 className="font-medium">{item.title}</h4>
                  <p className="text-sm text-gray-500">{item.desc}</p>
                </div>
              </div>
            </motion.div>
          </StaggerItem>
        )
      })}
    </StaggerChildren>
  )
}

function KnowledgeSurface() {
  return (
    <StaggerChildren stagger={0.1} className="space-y-4">
      <StaggerItem>
        <div className="flex items-center gap-2 mb-4">
          <SearchIcon className="w-4 h-4 text-gray-400" />
          <Input placeholder="Search knowledge base..." className="flex-1" />
        </div>
      </StaggerItem>
      
      {[
        { title: 'Getting Started Guide', category: 'Documentation', updated: '2 hours ago' },
        { title: 'API Reference', category: 'Technical', updated: '1 day ago' },
        { title: 'Best Practices', category: 'Guide', updated: '3 days ago' },
        { title: 'Troubleshooting', category: 'Support', updated: '1 week ago' },
      ].map((doc, idx) => (
        <StaggerItem key={doc.title}>
          <motion.div
            className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer"
            whileHover={{ x: 4 }}
          >
            <div className="flex items-center gap-3">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              <div>
                <h4 className="font-medium text-sm">{doc.title}</h4>
                <p className="text-xs text-gray-500">{doc.category} · Updated {doc.updated}</p>
              </div>
            </div>
            <ChevronUp className="w-4 h-4 text-gray-400 -rotate-90" />
          </motion.div>
        </StaggerItem>
      ))}
    </StaggerChildren>
  )
}

function SignalsSurface() {
  return (
    <StaggerChildren stagger={0.08} className="space-y-3">
      {[
        { type: 'expansion', label: 'Expansion Signal', confidence: 92, desc: 'Customer showing increased engagement patterns' },
        { type: 'risk', label: 'Risk Alert', confidence: 78, desc: 'Usage drop detected in key modules' },
        { type: 'engagement', label: 'Engagement Spike', confidence: 95, desc: 'Team collaboration metrics up 40%' },
        { type: 'renewal', label: 'Renewal Confidence', confidence: 88, desc: 'Strong health score trend' },
      ].map((signal, idx) => (
        <StaggerItem key={idx}>
          <motion.div
            className="flex items-center gap-4 p-3 rounded-lg border border-gray-200"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              signal.type === 'expansion' ? 'bg-green-100' :
              signal.type === 'risk' ? 'bg-red-100' :
              signal.type === 'engagement' ? 'bg-blue-100' :
              'bg-purple-100'
            }`}>
              <Activity className={`w-5 h-5 ${
                signal.type === 'expansion' ? 'text-green-600' :
                signal.type === 'risk' ? 'text-red-600' :
                signal.type === 'engagement' ? 'text-blue-600' :
                'text-purple-600'
              }`} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h4 className="font-medium">{signal.label}</h4>
                <Badge variant="outline" className="text-xs">{signal.confidence}%</Badge>
              </div>
              <p className="text-sm text-gray-500">{signal.desc}</p>
            </div>
          </motion.div>
        </StaggerItem>
      ))}
    </StaggerChildren>
  )
}

function EvidenceSurface() {
  return (
    <StaggerChildren stagger={0.1} className="space-y-4">
      <StaggerItem>
        <div className="p-4 rounded-lg border border-gray-200 bg-gray-50">
          <h4 className="font-medium mb-2">Evidence Chain</h4>
          <div className="space-y-2">
            {[
              { source: 'Salesforce CRM', confidence: 100, time: '2h ago' },
              { source: 'Gmail Integration', confidence: 98, time: '2h ago' },
              { source: 'Zoom Transcripts', confidence: 95, time: '3d ago' },
              { source: 'Entity Extraction', confidence: 92, time: '1h ago' },
              { source: 'Sentiment Analysis', confidence: 88, time: '1h ago' },
            ].map((ev, idx) => (
              <motion.div
                key={idx}
                className="flex items-center justify-between text-sm"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-indigo-500" />
                  <span>{ev.source}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-500">
                  <span>{ev.confidence}%</span>
                  <span className="text-xs">{ev.time}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </StaggerItem>
    </StaggerChildren>
  )
}
