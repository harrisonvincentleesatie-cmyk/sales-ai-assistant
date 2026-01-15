'use client'

import { useState, useEffect, useRef } from 'react'
import { 
  Mic, MicOff, AlertCircle, Brain, Shield, 
  Volume2, Clock, Sparkles, Zap, Users,
  Headphones, MessageSquare, Target, ChevronRight,
  TrendingDown, TrendingUp, Lightbulb, Copy
} from 'lucide-react'

// Coaching Engine with "Why this works" notes
interface CoachingResponse {
  text: string
  coachingNote: string
  tone: 'curious' | 'empathetic' | 'confident' | 'direct'
}

const coachingResponses: Record<string, CoachingResponse[]> = {
  'not interested': [
    {
      text: "May I ask—is it because you've already got your coverage sorted, or you just get 1000 of these calls a day?",
      coachingNote: "Finds the REAL objection. Most people say 'not interested' when they mean something else.",
      tone: 'curious'
    },
    {
      text: "Totally understand. Most people say that until they see what they're missing. What if I could show you in 60 seconds?",
      coachingNote: "Acknowledges then redirects. Creates curiosity without pressure.",
      tone: 'empathetic'
    },
    {
      text: "That's fair. Let me ask one thing—if you were to consider life insurance, what would matter most to you?",
      coachingNote: "Moves from NO to WHAT IF. Opens the door without commitment.",
      tone: 'curious'
    }
  ],
  
  'too many calls': [
    {
      text: "I hear that all the time. What if this was the one call that actually made sense for you?",
      coachingNote: "Agrees then reframes. Positions you as different from others.",
      tone: 'confident'
    },
    {
      text: "Totally get it. Mind if I ask what you're currently using for protection?",
      coachingNote: "Ignores the objection and moves to discovery. Most won't repeat it.",
      tone: 'direct'
    }
  ],
  
  'too expensive': [
    {
      text: "What if I could show you a way to get the same protection for 30% less?",
      coachingNote: "Offers immediate value. Moves from price to solution.",
      tone: 'confident'
    },
    {
      text: "I understand budget is tight. What monthly amount would feel comfortable for you?",
      coachingNote: "Acknowledges then gets specific. Moves from 'too expensive' to 'how much'.",
      tone: 'empathetic'
    }
  ],
  
  'send email': [
    {
      text: "I can definitely send info. But emails get buried—can I ask what you'd be looking for first?",
      coachingNote: "Agrees then adds value. Keeps conversation alive while offering to send.",
      tone: 'empathetic'  // or 'curious' or 'confident'
    },
    {
      text: "Sure thing. Most people just delete emails though—what if I summarized the key benefits now?",
      coachingNote: "Sets expectation that email won't work, offers immediate value instead.",
      tone: 'direct'
    }
  ]
}

// Common objections for simulation
const commonObjections = [
  "Not interested.",
  "I get 1000 of these calls.",
  "Too expensive.",
  "Send me an email.",
  "I'll think about it.",
  "Talk to my spouse first.",
  "Already have coverage.",
  "Call me back later."
]

export default function Home() {
  // Core States
  const [isCallActive, setIsCallActive] = useState(false)
  const [conversation, setConversation] = useState<{speaker: 'rep' | 'prospect', text: string, id: number, isObjection?: boolean}[]>([])
  const [engagementScore, setEngagementScore] = useState(100)
  const [currentObjection, setCurrentObjection] = useState<string>('')
  const [aiSuggestions, setAiSuggestions] = useState<CoachingResponse[]>([])
  const [callTimer, setCallTimer] = useState(0)
  const [prospectSpeaking, setProspectSpeaking] = useState(false)
  
  const messageIdRef = useRef(0)
  const conversationEndRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to latest message
  useEffect(() => {
    conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [conversation])

  // Call Timer & Auto Conversation
  useEffect(() => {
    let interval: NodeJS.Timeout
    
    if (isCallActive) {
      interval = setInterval(() => {
        setCallTimer(prev => prev + 1)
        
        // Auto prospect conversation every 4-8 seconds
        if (callTimer > 2 && callTimer % Math.floor(4 + Math.random() * 4) === 0) {
          simulateProspect()
        }
      }, 1000)
    }
    
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isCallActive, callTimer])

  // Start/Stop Call
  const toggleCall = async () => {
    if (!isCallActive) {
      try {
        // Request microphone
        await navigator.mediaDevices.getUserMedia({ audio: true })
        setIsCallActive(true)
        
        // Start conversation
        addMessage('rep', "Hi, this is Alex from SecureLife Insurance. How are you today?")
        
        // First prospect response after 2 seconds
        setTimeout(() => {
          simulateProspect()
        }, 2000)
        
      } catch (error) {
        alert('Please allow microphone access to enable call analysis.')
      }
    } else {
      setIsCallActive(false)
      setAiSuggestions([])
      setCurrentObjection('')
      setEngagementScore(100)
    }
  }

  // Add message to conversation
  const addMessage = (speaker: 'rep' | 'prospect', text: string, isObjection?: boolean) => {
    const id = messageIdRef.current++
    setConversation(prev => [...prev, { speaker, text, id, isObjection }])
    
    if (speaker === 'prospect') {
      setProspectSpeaking(true)
      setTimeout(() => setProspectSpeaking(false), 1000)
    }
  }

  // Simulate prospect with objection detection
  const simulateProspect = () => {
    if (!isCallActive) return
    
    const text = commonObjections[Math.floor(Math.random() * commonObjections.length)]
    const isObjection = detectObjection(text)
    
    addMessage('prospect', text, isObjection)
    
    // Update engagement score
    if (isObjection) {
      setEngagementScore(prev => Math.max(0, prev - 15))
      setCurrentObjection(text)
      generateAiSuggestions(text)
    } else {
      setEngagementScore(prev => Math.min(100, prev + 5))
    }
  }

  // Detect objection
  const detectObjection = (text: string): boolean => {
    const lower = text.toLowerCase()
    const objections = ['not interested', 'too many', 'expensive', 'send email', 'think about', 'talk to spouse', 'already have', 'call back']
    return objections.some(obj => lower.includes(obj))
  }

  // Generate AI suggestions for objection
  const generateAiSuggestions = (objectionText: string) => {
    const lower = objectionText.toLowerCase()
    let suggestions: CoachingResponse[] = []
    
    // Find matching coaching responses
    for (const [key, responses] of Object.entries(coachingResponses)) {
      if (lower.includes(key)) {
        suggestions = responses
        break
      }
    }
    
    // Default response if no match
    if (suggestions.length === 0) {
      suggestions = [{
        text: "I understand. Could you tell me more about what's holding you back?",
        coachingNote: "Open-ended question to uncover the real objection.",
        tone: 'curious'
      }]
    }
    
    setAiSuggestions(suggestions)
  }

  // PANIC BUTTON - Manual trigger
  const handlePanic = () => {
    if (!isCallActive) {
      alert('Start a call first to enable AI analysis.')
      return
    }

    // Use last prospect message or generate one
    const lastProspectMsg = conversation
      .filter(msg => msg.speaker === 'prospect')
      .slice(-1)[0]?.text || "Not interested."
    
    generateAiSuggestions(lastProspectMsg)
    setCurrentObjection(lastProspectMsg)
    
    // Small engagement hit for needing help
    setEngagementScore(prev => Math.max(0, prev - 5))
  }

  // Use a suggestion (simulate rep response)
  const useSuggestion = (suggestion: string) => {
    if (!isCallActive) return
    
    addMessage('rep', suggestion)
    setAiSuggestions([])
    setCurrentObjection('')
    
    // Prospect responds after 3 seconds
    setTimeout(() => {
      simulateProspect()
    }, 3000)
  }

  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`
  }

  // Get tone color
  const getToneColor = (tone: string) => {
    switch (tone) {
      case 'curious': return 'text-blue-400'
      case 'empathetic': return 'text-green-400'
      case 'confident': return 'text-purple-400'
      case 'direct': return 'text-amber-400'
      default: return 'text-gray-400'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 p-4 md:p-6">
      
      {/* Header */}
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Indi Coach AI
              </h1>
              <p className="text-xs text-gray-500">Live Sales Call Assistant</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={toggleCall}
              className={`px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-all duration-300 ${
                isCallActive 
                  ? 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800' 
                  : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700'
              }`}
            >
              {isCallActive ? (
                <>
                  <MicOff className="w-4 h-4" />
                  End Call
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  Start Coaching
                </>
              )}
            </button>
          </div>
        </div>

        {/* Engagement Score - INDI COACH STYLE */}
        <div className="mb-6">
          <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800/50 p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold mb-2">Call Engagement</h2>
                <p className="text-sm text-gray-400">Real-time prospect engagement score</p>
              </div>
              
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className="text-4xl font-bold">
                    <span className={engagementScore > 70 ? 'text-green-400' : engagementScore > 40 ? 'text-yellow-400' : 'text-red-400'}>
                      {engagementScore}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">Score</div>
                </div>
                
                <div className="flex-1 max-w-md">
                  <div className="flex justify-between text-sm text-gray-400 mb-1">
                    <span>Low</span>
                    <span>High</span>
                  </div>
                  <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${
                        engagementScore > 70 ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                        engagementScore > 40 ? 'bg-gradient-to-r from-yellow-500 to-amber-500' :
                        'bg-gradient-to-r from-red-500 to-orange-500'
                      }`}
                      style={{ width: `${engagementScore}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 mt-2">
                    <div className="flex items-center gap-1">
                      {engagementScore < 50 ? (
                        <TrendingDown className="w-3 h-3 text-red-400" />
                      ) : (
                        <TrendingUp className="w-3 h-3 text-green-400" />
                      )}
                      <span>{engagementScore < 50 ? 'Disengaging' : 'Engaged'}</span>
                    </div>
                    <span>{formatTime(callTimer)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Panel - Live Conversation */}
          <div className="lg:col-span-2 space-y-6">
            {/* Conversation Panel */}
            <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800/50 overflow-hidden">
              <div className="p-6 border-b border-gray-800/50">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <Headphones className="w-5 h-5 text-blue-400" />
                    <h2 className="text-xl font-semibold">Live Conversation</h2>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-500" />
                      <span className="font-mono text-lg">{formatTime(callTimer)}</span>
                    </div>
                    
                    <div className={`px-3 py-1.5 rounded-lg flex items-center gap-2 ${
                      isCallActive 
                        ? 'bg-green-900/30 text-green-400 border border-green-800/50' 
                        : 'bg-gray-800 text-gray-400'
                    }`}>
                      <Volume2 className="w-4 h-4" />
                      <span className="text-sm">{isCallActive ? 'Listening' : 'Paused'}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="p-6">
                {/* Conversation Messages */}
                <div 
                  className="space-y-4 max-h-[350px] overflow-y-auto pr-4 mb-6"
                  id="conversation-container"
                >
                  {conversation.map((msg) => (
                    <div 
                      key={msg.id}
                      className={`flex gap-3 animate-slide-in ${msg.speaker === 'rep' ? 'justify-end' : 'justify-start'}`}
                    >
                      {msg.speaker === 'prospect' && (
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
                          prospectSpeaking && msg.id === conversation[conversation.length - 1]?.id
                            ? 'bg-gradient-to-br from-red-500 to-red-600 scale-110'
                            : 'bg-gray-800'
                        }`}>
                          <Users className="w-5 h-5" />
                        </div>
                      )}
                      
                      <div className={`max-w-[80%] ${msg.speaker === 'rep' ? 'text-right' : ''}`}>
                        <div className={`inline-block px-4 py-3 rounded-2xl transition-all duration-300 relative ${
                          msg.speaker === 'prospect'
                            ? msg.isObjection 
                              ? 'bg-red-900/30 border-2 border-red-700/50' 
                              : 'bg-gray-800/80 border border-gray-700/50'
                            : 'bg-gradient-to-r from-blue-900/40 to-blue-800/30 border border-blue-800/30'
                        }`}>
                          {msg.isObjection && (
                            <div className="absolute -top-2 -right-2">
                              <AlertCircle className="w-5 h-5 text-red-500" />
                            </div>
                          )}
                          
                          <p className="text-sm opacity-80 mb-1 flex items-center gap-2">
                            {msg.speaker === 'prospect' ? (
                              <>
                                <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                                Prospect
                                {msg.isObjection && (
                                  <span className="text-xs text-red-400 font-medium">OBJECTION</span>
                                )}
                              </>
                            ) : (
                              <>
                                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                                You
                              </>
                            )}
                          </p>
                          <p className="text-white">{msg.text}</p>
                        </div>
                      </div>
                      
                      {msg.speaker === 'rep' && (
                        <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-blue-600 to-blue-700">
                          <MessageSquare className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                  ))}
                  <div ref={conversationEndRef} />
                </div>
                
                {/* Objection Alert - AUTO DETECTED */}
                {currentObjection && (
                  <div className="mb-6 p-4 bg-red-900/30 border-2 border-red-800/50 rounded-xl animate-pulse">
                    <div className="flex items-center gap-3">
                      <AlertCircle className="w-5 h-5 text-red-400" />
                      <div className="flex-1">
                        <div className="font-medium text-red-300">Objection Detected</div>
                        <div className="text-sm text-red-200">"{currentObjection}"</div>
                      </div>
                      <button
                        onClick={handlePanic}
                        className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 rounded-lg font-medium text-sm"
                      >
                        Get AI Help
                      </button>
                    </div>
                  </div>
                )}
                
                {/* Controls */}
                <div className="flex gap-3">
                  <button
                    onClick={simulateProspect}
                    disabled={!isCallActive}
                    className="flex-1 py-3 bg-gray-800 hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed rounded-xl font-medium transition-all"
                  >
                    Simulate Prospect Objection
                  </button>
                  
                  <button
                    onClick={handlePanic}
                    disabled={!isCallActive}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-30 disabled:cursor-not-allowed rounded-xl font-medium flex items-center gap-2 transition-all"
                  >
                    <AlertCircle className="w-5 h-5" />
                    Manual Panic
                  </button>
                </div>
              </div>
            </div>

            {/* AI Coaching Suggestions */}
            <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800/50 p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600/20 to-pink-600/20 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">AI Coaching</h2>
                    <p className="text-sm text-gray-500">Natural rebuttals with coaching notes</p>
                  </div>
                </div>
                
                {currentObjection && (
                  <div className="px-3 py-1.5 bg-gray-800/50 rounded-lg border border-gray-700">
                    <span className="text-sm text-gray-300">Responding to: </span>
                    <span className="text-sm font-medium text-red-300">"{currentObjection.substring(0, 30)}..."</span>
                  </div>
                )}
              </div>
              
              {/* Coaching Response Cards */}
              <div className="space-y-4">
                {aiSuggestions.length > 0 ? (
                  aiSuggestions.map((response, index) => (
                    <div 
                      key={index}
                      className="group animate-slide-in"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-xl p-5 border border-gray-700/50 group-hover:border-blue-500/30 transition-all duration-300">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              index === 0 ? 'bg-gradient-to-br from-green-600/20 to-emerald-600/20' :
                              index === 1 ? 'bg-gradient-to-br from-blue-600/20 to-cyan-600/20' :
                              'bg-gradient-to-br from-purple-600/20 to-pink-600/20'
                            }`}>
                              <MessageSquare className={`w-4 h-4 ${
                                index === 0 ? 'text-green-400' :
                                index === 1 ? 'text-blue-400' :
                                'text-purple-400'
                              }`} />
                            </div>
                            <div>
                              <span className={`text-sm font-medium ${getToneColor(response.tone)}`}>
                                {response.tone.toUpperCase()}
                              </span>
                              <span className="text-xs text-gray-500 ml-2">
                                {index === 0 ? 'RECOMMENDED' : `Option ${index + 1}`}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => useSuggestion(response.text)}
                            className="opacity-0 group-hover:opacity-100 px-4 py-1.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-lg font-medium text-sm transition-all"
                          >
                            Use This
                          </button>
                        </div>
                        
                        {/* Suggested Response */}
                        <div className="mb-4">
                          <p className="text-white text-lg leading-relaxed">"{response.text}"</p>
                        </div>
                        
                        {/* Coaching Note - INDI COACH STYLE */}
                        <div className="mt-4 p-4 bg-gray-900/50 rounded-lg border border-gray-700/50">
                          <div className="flex items-center gap-2 mb-2">
                            <Lightbulb className="w-4 h-4 text-yellow-500" />
                            <span className="text-sm font-medium text-yellow-400">Why this works:</span>
                          </div>
                          <p className="text-sm text-gray-300">{response.coachingNote}</p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 mx-auto mb-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl flex items-center justify-center">
                      <Target className="w-8 h-8 text-gray-600" />
                    </div>
                    <p className="text-gray-400">AI coaching will appear here</p>
                    <p className="text-gray-600 text-sm mt-2">
                      When prospect objects, AI suggests natural rebuttals with coaching notes
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Panel - Stats & Quick Actions */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800/50 p-6">
              <h3 className="text-lg font-semibold mb-4">Call Analytics</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-800/30 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600/20 to-blue-700/20 flex items-center justify-center">
                      <Clock className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Duration</p>
                      <p className="text-xl font-semibold">{formatTime(callTimer)}</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-gray-800/30 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-600/20 to-emerald-600/20 flex items-center justify-center">
                      <Zap className="w-5 h-5 text-green-400" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">AI Response Time</p>
                      <p className="text-xl font-semibold">&lt;1s</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-gray-800/30 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600/20 to-pink-600/20 flex items-center justify-center">
                      <Brain className="w-5 h-5 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Objections Detected</p>
                      <p className="text-xl font-semibold">
                        {conversation.filter(m => m.isObjection).length}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Common Objections */}
            <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800/50 p-6">
              <h3 className="text-lg font-semibold mb-4">Common Objections</h3>
              
              <div className="space-y-2">
                {commonObjections.map((objection, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      if (isCallActive) {
                        addMessage('prospect', objection, true)
                        setEngagementScore(prev => Math.max(0, prev - 15))
                        setCurrentObjection(objection)
                        generateAiSuggestions(objection)
                      }
                    }}
                    disabled={!isCallActive}
                    className="w-full text-left p-3 bg-gray-800/30 hover:bg-gray-800/50 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-300 group-hover:text-white transition-colors">
                        {objection}
                      </span>
                      <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-blue-400 transition-colors" />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Pricing Card */}
            <div className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 backdrop-blur-sm rounded-2xl border border-blue-800/30 p-6">
              <div className="text-center">
                <div className="w-12 h-12 mx-auto mb-4 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Pro Plan</h3>
                <div className="flex items-baseline justify-center gap-1 mb-4">
                  <span className="text-3xl font-bold">$49</span>
                  <span className="text-gray-400">/month</span>
                </div>
                
                <div className="space-y-2 mb-6">
                  {[
                    'Live dual transcription',
                    'Auto objection detection',
                    'Engagement scoring',
                    'AI coaching notes',
                    'Natural rebuttals',
                    'Unlimited calls'
                  ].map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-gray-300">{feature}</span>
                    </div>
                  ))}
                </div>
                
                <button className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl font-medium transition-all">
                  Start 7-Day Trial
                </button>
                
                <p className="text-xs text-gray-400 mt-3">No credit card • Cancel anytime</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-gray-800/50 text-center">
          <p className="text-sm text-gray-500">
            Indi Coach AI • Real-time sales call coaching with auto objection detection
          </p>
          <p className="text-xs text-gray-700 mt-1">
            Listens to both sides • Detects objections • Suggests natural rebuttals • Explains why they work
          </p>
        </div>
      </div>
    </div>
  )
}