'use client'

import { useState, useRef } from 'react'

interface ConversationLine {
  speaker: 'rep' | 'prospect'
  text: string
  timestamp: Date
  isObjection?: boolean
}

export default function useCallRecorder() {
  const [isRecording, setIsRecording] = useState(false)
  const [conversation, setConversation] = useState<ConversationLine[]>([])
  const [engagementScore, setEngagementScore] = useState(100)
  const [currentObjection, setCurrentObjection] = useState<string>('')
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const conversationBufferRef = useRef<string>('')
  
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

  // Start recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000
        }
      })
      
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      
      // Start simulated conversation
      startSimulatedConversation()
      
      mediaRecorder.start()
      setIsRecording(true)
      
    } catch (error) {
      console.error('Microphone error:', error)
      alert('Please allow microphone access.')
    }
  }

  // Simulated conversation for demo
  const startSimulatedConversation = () => {
    // Initial conversation
    addConversationLine('rep', "Hi, this is Alex from SecureLife Insurance. How are you today?")
    
    // Simulate prospect responses every 3-5 seconds
    const simulateProspect = () => {
      if (!isRecording) return
      
      const randomLine = commonObjections[Math.floor(Math.random() * commonObjections.length)]
      addConversationLine('prospect', randomLine)
      
      // Check if it's an objection
      checkForObjection(randomLine)
      
      // Schedule next line
      setTimeout(simulateProspect, 3000 + Math.random() * 4000)
    }
    
    setTimeout(simulateProspect, 2000)
  }

  // Add line to conversation
  const addConversationLine = (speaker: 'rep' | 'prospect', text: string) => {
    const isObjection = speaker === 'prospect' && detectObjection(text)
    
    const newLine: ConversationLine = {
      speaker,
      text,
      timestamp: new Date(),
      isObjection
    }
    
    setConversation(prev => [...prev, newLine])
    
    // Update engagement score
    if (speaker === 'prospect') {
      if (isObjection) {
        setEngagementScore(prev => Math.max(0, prev - 15))
        setCurrentObjection(text)
      } else {
        setEngagementScore(prev => Math.min(100, prev + 5))
      }
    }
    
    // Keep buffer of last 30 seconds
    conversationBufferRef.current += `${speaker}: ${text}\n`
    if (conversationBufferRef.current.length > 500) {
      conversationBufferRef.current = conversationBufferRef.current.slice(-500)
    }
  }

  // Detect objections
  const detectObjection = (text: string): boolean => {
    const objections = [
      'not interested',
      'too many',
      'expensive',
      'send email',
      'think about',
      'talk to spouse',
      'already have',
      'call back',
      'no thanks',
      'not now',
      'busy'
    ]
    
    const lower = text.toLowerCase()
    return objections.some(obj => lower.includes(obj))
  }

  const checkForObjection = (text: string) => {
    if (detectObjection(text)) {
      setCurrentObjection(text)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop())
      setIsRecording(false)
      setConversation([])
      setEngagementScore(100)
      setCurrentObjection('')
    }
  }

  const getConversationContext = () => {
    return conversationBufferRef.current
  }

  const simulateRepSpeech = (text: string) => {
    addConversationLine('rep', text)
  }

  return {
    isRecording,
    conversation,
    engagementScore,
    currentObjection,
    startRecording,
    stopRecording,
    getConversationContext,
    simulateRepSpeech,
    addConversationLine
  }
}