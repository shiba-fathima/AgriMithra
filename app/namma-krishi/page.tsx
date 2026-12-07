"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Mic,
  MicOff,
  Bot,
  User,
  Volume2,
  VolumeX,
  Send,
  Leaf,
  Globe,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Square,
  AlertCircle,
  KeyRound,
  X,
} from "lucide-react"
import { generateAgriSathiReply } from "@/lib/agrisathi-ai"
import { WhatsAppIcon, OWNER_WHATSAPP_DISPLAY } from "@/components/whatsapp-button"

interface Message {
  role: "user" | "ai"
  text: string
  timestamp?: string
  langCode?: string
  sourceLabel?: string
}

interface LanguageMeta {
  code: string
  label: string
  name: string
  speechLang: string
  welcome: string
  placeholder: string
  topics: string[]
}

const LANGUAGES: Record<string, LanguageMeta> = {
  auto: {
    code: "auto",
    label: "Auto",
    name: "Auto Detect",
    speechLang: "en-IN",
    welcome:
      "Namaste! I am AgriSathi — your 24/7 AI agricultural assistant. Select ಕನ್ನಡ (Kannada) or any language above, or ask your farming question directly in Kannada, Hindi, Tamil, Telugu, Malayalam, Marathi, Bengali, or English.",
    placeholder: "Type or speak your farming question in any language...",
    topics: [
      "Today's Coconut & Arecanut Price",
      "Arecanut Kole Roga Remedy",
      "NPK 19:19:19 Dosage",
      "PM-KISAN Scheme Benefits",
      "Drip Irrigation Subsidy",
      "Today's Weather Spray Advice",
    ],
  },
  kn: {
    code: "kn",
    label: "ಕನ್ನಡ",
    name: "Kannada",
    speechLang: "kn-IN",
    welcome:
      "ನಮಸ್ಕಾರ! ನಾನು ಅಗ್ರಿಸಾಥಿ — ನಿಮ್ಮ 24/7 ಡಿಜಿಟಲ್ ಕೃಷಿ AI ತಜ್ಞ. ಅಡಿಕೆ, ತೆಂಗು, ಭತ್ತ, ಟೊಮೇಟೊ, ಬಾಳೆ ಬೆಳೆ ರೋಗಗಳು, ಗೊಬ್ಬರ ಪ್ರಮಾಣ, ಇಂದಿನ ಲೈವ್ ಮಾರುಕಟ್ಟೆ ಧಾರಣೆ ಅಥವಾ ಸರ್ಕಾರದ ಯೋಜನೆಗಳ ಬಗ್ಗೆ ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ ಅಥವಾ ಮಾತನಾಡಿ.",
    placeholder: "ಕನ್ನಡದಲ್ಲಿ ನಿಮ್ಮ ಕೃಷಿ ಪ್ರಶ್ನೆಯನ್ನು ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮೈಕ್ ಒತ್ತಿ ಮಾತನಾಡಿ...",
    topics: [
      "ಇಂದಿನ ಅಡಿಕೆ ಮತ್ತು ತೆಂಗಿನಕಾಯಿ ಬೆಲೆ ಎಷ್ಟು?",
      "ಅಡಿಕೆ ಕೊಳೆ ರೋಗ ಪರಿಹಾರ",
      "ತೆಂಗಿನಕಾಯಿ ನುಸಿ ಪೀಡೆ ನಿಯಂತ್ರಣ",
      "ಟೊಮೇಟೊ ಎಲೆ ಸುರುಳಿ ರೋಗ",
      "ಭತ್ತದ ಕಾಂಡ ಕೊರೆಯುವ ಹುಳು",
      "ಹನಿ ನೀರಾವರಿ ಸಹಾಯಧನ",
      "ಪಿಎಂ ಕಿಸಾನ್ ಯೋಜನೆ ಮಾಹಿತಿ",
      "ಇಂದಿನ ಹವಾಮಾನ ಮತ್ತು ಸಿಂಪಡಣೆ ಸಲಹೆ",
    ],
  },
  hi: {
    code: "hi",
    label: "हिन्दी",
    name: "Hindi",
    speechLang: "hi-IN",
    welcome:
      "नमस्ते! मैं एग्रीसाथी हूँ — आपका 24/7 कृषि AI विशेषज्ञ। फसल में लगने वाले रोग, खाद की सही मात्रा, ताजा मंडी भाव या सरकारी योजनाओं के बारे में हिन्दी में पूछें।",
    placeholder: "हिन्दी में अपना कृषि संबंधी प्रश्न लिखें या बोलें...",
    topics: [
      "आज का मंडी भाव क्या है?",
      "टमाटर लीफ कर्ल रोग",
      "धान में तना छेदक कीट",
      "यूरिया और एनपीके मात्रा",
      "पीएम किसान सम्मान निधि",
    ],
  },
  ta: {
    code: "ta",
    label: "தமிழ்",
    name: "Tamil",
    speechLang: "ta-IN",
    welcome:
      "வணக்கம்! நான் அக்ரிசாதி — உங்கள் 24/7 விவசாய AI ஆலோசகர். பயிர் நோய்கள், பூச்சி கட்டுப்பாடு, உர மேலாண்மை, அல்லது அரசு மானியங்கள் குறித்த கேள்விகளை தமிழில் கேளுங்கள்.",
    placeholder: "தமிழில் உங்கள் விவசாய கேள்வியை தட்டச்சு செய்யவும் அல்லது பேசவும்...",
    topics: [
      "தக்காளி இலைச்சுருள் நோய்",
      "நெல் தண்டு துளைப்பான்",
      "இயற்கை பூச்சி விரட்டி",
      "சொட்டு நீர் பாசனம்",
    ],
  },
  te: {
    code: "te",
    label: "తెలుగు",
    name: "Telugu",
    speechLang: "te-IN",
    welcome:
      "నమస్కారం! నేను అగ్రిసాథి — మీ 24/7 వ్యవసాయ AI సహాయకుడిని. పంట తెగుళ్లు, ఎరువుల వాడకం, నీటిపారుదల లేదా ప్రభుత్వ పథకాల గురించి తెలుగులో అడగండి.",
    placeholder: "తెలుగులో మీ వ్యవసాయ ప్రశ్నను టైప్ చేయండి లేదా మాట్లాడండి...",
    topics: [
      "టమాటా ఆకు ముడుత తెగులు",
      "వరి కాండం తొలిచే పురుగు",
      "సేంద్రీయ ఎరువుల వాడకం",
      "రైతు భరోసా పథకం",
    ],
  },
  ml: {
    code: "ml",
    label: "മലയാളം",
    name: "Malayalam",
    speechLang: "ml-IN",
    welcome:
      "നമസ്കാരം! ഞാൻ അഗ്രിസാഥി — നിങ്ങളുടെ 24/7 കാർഷിക AI സഹായി. വിള രോഗങ്ങൾ, കീടനിയന്ത്രണം, വളപ്രയോഗം, അല്ലെങ്കിൽ കാർഷിക സബ്സിഡികൾ എന്നിവയെക്കുറിച്ച് മലയാളത്തിൽ ചോദിക്കൂ.",
    placeholder: "മലയാളത്തിൽ നിങ്ങളുടെ കാർഷിക സംശയം ടൈപ്പ് ചെയ്യുക അല്ലെങ്കിൽ സംസാരിക്കുക...",
    topics: [
      "തെങ്ങിന്റെ മണ്ഡരി ബാധ",
      "നെല്ലിലെ കീടബാധ",
      "ജൈവ വളങ്ങൾ",
      "തുള്ളി നന സബ്സിഡി",
    ],
  },
  mr: {
    code: "mr",
    label: "मराठी",
    name: "Marathi",
    speechLang: "mr-IN",
    welcome:
      "नमस्कार! मी ॲग्रीसाथी — आपला 24/7 कृषी AI सल्लागार. पिकांवरील रोग, खत व्यवस्थापन, कीड नियंत्रण किंवा शासकीय अनुदानाबद्दल तुमचे प्रश्न मराठीत विचारा.",
    placeholder: "मराठीत आपला शेतीविषयक प्रश्न लिहा किंवा बोला...",
    topics: [
      "टोमॅटोवरील पर्णकुंचन रोग",
      "सेंद्रिय खत व्यवस्थापन",
      "ठिबक सिंचन योजना",
    ],
  },
  bn: {
    code: "bn",
    label: "বাংলা",
    name: "Bengali",
    speechLang: "bn-IN",
    welcome:
      "নমস্কার! আমি এগ্রিসাথী — আপনার 24/7 কৃষি AI বিশেষজ্ঞ। ফসলের রোগ, সার প্রয়োগ, পোকামাকড় দমন বা সরকারি প্রকল্প সম্পর্কে বাংলায় জিজ্ঞাসা করুন।",
    placeholder: "বাংলায় আপনার কৃষিকাজের প্রশ্ন টাইপ করুন বা বলুন...",
    topics: [
      "টমেটোর পাতা কোঁকড়ানো রোগ",
      "ধানের মাজরা পোকা দমন",
      "জৈব সার প্রয়োগ",
    ],
  },
  en: {
    code: "en",
    label: "English",
    name: "English",
    speechLang: "en-IN",
    welcome:
      "Hello! I am AgriSathi — your 24/7 agricultural AI expert. Ask me about live APMC market prices, crop disease remedies, NPK dosages, drip irrigation, or PM-KISAN subsidies.",
    placeholder: "Type or speak your farming question in English...",
    topics: [
      "Today's Coconut & Arecanut Price",
      "Tomato Leaf Curl Virus",
      "NPK 19:19:19 Application",
      "Drip Irrigation Setup",
      "PM-KISAN Scheme Benefits",
    ],
  },
}

// Unicode script detector for automatic accurate TTS selection
function detectScriptLanguage(text: string): string {
  if (/[\u0C80-\u0CFF]/.test(text)) return "kn-IN"
  if (/[\u0B80-\u0BFF]/.test(text)) return "ta-IN"
  if (/[\u0C00-\u0C7F]/.test(text)) return "te-IN"
  if (/[\u0D00-\u0D7F]/.test(text)) return "ml-IN"
  if (/[\u0980-\u09FF]/.test(text)) return "bn-IN"
  if (/[\u0900-\u097F]/.test(text)) return "hi-IN"
  return "en-IN"
}

// Sanitize text so SpeechSynthesis speaks naturally without pronouncing symbols
function prepareTextForSpeech(text: string, targetLang: string): string {
  let clean = text
    .replace(/\*\*/g, "")
    .replace(/\*/g, "")
    .replace(/#+\s/g, "")
    .replace(/[`_~]/g, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, "")

  if (targetLang === "kn-IN") {
    clean = clean
      .replace(/₹\s*/g, "ರೂಪಾಯಿ ")
      .replace(/(\d+)%/g, "ಶೇಕಡಾ $1")
      .replace(/\bml\b/gi, "ಎಂಎಲ್")
      .replace(/\bkg\b/gi, "ಕೆಜಿ")
  } else {
    clean = clean.replace(/₹\s*/g, "rupees ")
  }

  return clean.replace(/\s+/g, " ").trim()
}

// Split text into clean sentence chunks so Chrome desktop doesn't truncate TTS mid-speech
function splitIntoSpeechChunks(text: string): string[] {
  const parts = text.split(/(?<=[।.!?])\s+/)
  const chunks: string[] = []
  let buffer = ""

  for (const part of parts) {
    if ((buffer + " " + part).length > 180 && buffer.length > 0) {
      chunks.push(buffer.trim())
      buffer = part
    } else {
      buffer = buffer ? `${buffer} ${part}` : part
    }
  }
  if (buffer.trim()) chunks.push(buffer.trim())
  return chunks.length > 0 ? chunks : [text]
}

export default function NammaKrishiPage() {
  const [language, setLanguage] = useState<string>("kn")
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      text: LANGUAGES.kn.welcome,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      langCode: "kn",
    },
  ])
  const [isListening, setIsListening] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null)
  const [transcript, setTranscript] = useState("")
  const [inputText, setInputText] = useState("")
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [speechError, setSpeechError] = useState<string | null>(null)
  const [showKeyModal, setShowKeyModal] = useState(false)
  const [customApiKey, setCustomApiKey] = useState("")

  const recognitionRef = useRef<any>(null)
  const transcriptBuffer = useRef("")
  const synthRef = useRef<SpeechSynthesis | null>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const speechSessionRef = useRef<number>(0)

  const activeLangConfig = LANGUAGES[language] || LANGUAGES.kn

  // Load saved custom Gemini API key if any
  useEffect(() => {
    try {
      const saved = localStorage.getItem("agrisathi_gemini_key")
      if (saved) setCustomApiKey(saved)
    } catch {}
  }, [])

  const loadVoices = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const availableVoices = window.speechSynthesis.getVoices()
      if (availableVoices && availableVoices.length > 0) {
        setVoices(availableVoices)
      }
    }
  }, [])

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      synthRef.current = window.speechSynthesis
      loadVoices()
      window.speechSynthesis.onvoiceschanged = loadVoices
    }
  }, [loadVoices])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isProcessing])

  const findBestVoice = useCallback(
    (targetLang: string): SpeechSynthesisVoice | null => {
      const list =
        voices.length > 0
          ? voices
          : typeof window !== "undefined" && "speechSynthesis" in window
          ? window.speechSynthesis.getVoices()
          : []
      const prefix = targetLang.split("-")[0].toLowerCase()

      return (
        list.find(
          (v) =>
            v.lang.toLowerCase() === targetLang.toLowerCase() &&
            v.name.toLowerCase().includes("google")
        ) ||
        list.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
        list.find((v) => v.lang.toLowerCase().startsWith(prefix)) ||
        list.find((v) => v.lang.toLowerCase().includes(prefix)) ||
        null
      )
    },
    [voices]
  )

  const activeMatchingVoice = findBestVoice(activeLangConfig.speechLang)

  // Initialize Speech Recognition according to selected language
  useEffect(() => {
    if (typeof window === "undefined") return

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition()
      recognition.continuous = false
      recognition.interimResults = true
      recognition.maxAlternatives = 1
      recognition.lang = activeLangConfig.speechLang

      recognition.onresult = (event: any) => {
        let currentTranscript = ""
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          currentTranscript += event.results[i][0].transcript
        }
        setTranscript(currentTranscript)
        transcriptBuffer.current = currentTranscript
      }

      recognition.onend = () => {
        setIsListening(false)
        if (transcriptBuffer.current.trim().length > 0) {
          handleUserSubmit(transcriptBuffer.current)
        }
        setTranscript("")
        transcriptBuffer.current = ""
      }

      recognition.onerror = (e: any) => {
        setIsListening(false)
        if (e.error === "not-allowed") {
          setSpeechError(
            language === "kn"
              ? "ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಮೈಕ್ ಅನುಮತಿ ನೀಡಿ."
              : "Microphone permission denied. Please allow microphone access in your browser."
          )
        } else if (e.error === "no-speech") {
          setSpeechError(
            language === "kn"
              ? "ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮೈಕ್ ಒತ್ತಿ ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ."
              : "No speech detected. Please tap Speak and try again."
          )
        }
      }

      recognitionRef.current = recognition
    }

    return () => {
      try {
        recognitionRef.current?.abort()
      } catch {}
    }
  }, [language, activeLangConfig.speechLang])

  const stopSpeaking = useCallback(() => {
    speechSessionRef.current += 1
    if (synthRef.current) {
      synthRef.current.cancel()
    }
    setIsSpeaking(false)
    setSpeakingIndex(null)
  }, [])

  const speakOutLoud = useCallback(
    (text: string, msgIndex?: number, forcedLangCode?: string) => {
      if (!synthRef.current) return

      speechSessionRef.current += 1
      const currentSession = speechSessionRef.current
      synthRef.current.cancel()

      const detected = detectScriptLanguage(text)
      const targetLang =
        forcedLangCode === "kn"
          ? "kn-IN"
          : language === "auto"
          ? detected
          : activeLangConfig.speechLang

      const speakable = prepareTextForSpeech(text, targetLang)
      if (!speakable) return

      const bestVoice = findBestVoice(targetLang)
      const chunks = splitIntoSpeechChunks(speakable)

      setIsSpeaking(true)
      if (typeof msgIndex === "number") setSpeakingIndex(msgIndex)

      const speakChunkAt = (idx: number) => {
        if (
          currentSession !== speechSessionRef.current ||
          idx >= chunks.length ||
          !synthRef.current
        ) {
          if (currentSession === speechSessionRef.current) {
            setIsSpeaking(false)
            setSpeakingIndex(null)
          }
          return
        }

        const utterance = new SpeechSynthesisUtterance(chunks[idx])
        utterance.lang = targetLang
        utterance.rate = targetLang === "kn-IN" ? 0.92 : 0.96
        utterance.pitch = 1.0
        if (bestVoice) utterance.voice = bestVoice

        utterance.onend = () => {
          speakChunkAt(idx + 1)
        }
        utterance.onerror = () => {
          if (currentSession === speechSessionRef.current) {
            setIsSpeaking(false)
            setSpeakingIndex(null)
          }
        }

        synthRef.current.speak(utterance)
      }

      speakChunkAt(0)
    },
    [language, activeLangConfig.speechLang, findBestVoice]
  )

  const handleSelectLanguage = (langCode: string) => {
    stopSpeaking()
    setSpeechError(null)
    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
    }

    setLanguage(langCode)
    setInputText("")
    setTranscript("")
    transcriptBuffer.current = ""

    const targetConfig = LANGUAGES[langCode] || LANGUAGES.kn

    setMessages([
      {
        role: "ai",
        text: targetConfig.welcome,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        langCode: targetConfig.code,
      },
    ])

    setTimeout(() => {
      textareaRef.current?.focus()
    }, 100)
  }

  const toggleListen = () => {
    setSpeechError(null)
    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
    } else {
      stopSpeaking()
      setTranscript("")
      transcriptBuffer.current = ""
      try {
        if (!recognitionRef.current) {
          setSpeechError(
            "Speech recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge."
          )
          return
        }
        recognitionRef.current.lang = activeLangConfig.speechLang
        recognitionRef.current.start()
        setIsListening(true)
      } catch (e) {
        console.warn("Speech API error:", e)
        setIsListening(false)
      }
    }
  }

  const handleTextSubmit = () => {
    const text = inputText.trim()
    if (!text || isProcessing) return
    setInputText("")
    handleUserSubmit(text)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleTextSubmit()
    }
  }

  const handleUserSubmit = async (text: string) => {
    if (!text.trim()) return

    setSpeechError(null)
    stopSpeaking()

    const userMsg: Message = {
      role: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }
    setMessages((prev) => [...prev, userMsg])
    setIsProcessing(true)

    try {
      const reply = await generateAgriSathiReply({
        query: text,
        language,
        customApiKey,
      })

      const sourceBadge =
        reply.source === "live-agmarknet"
          ? "Live Govt. Agmarknet Feed"
          : reply.source === "gemini"
          ? "Gemini AI"
          : reply.resolvedLang === "kn"
          ? "AgriSathi ಕನ್ನಡ ತಜ್ಞ"
          : "AgriSathi AI"

      const aiMsg: Message = {
        role: "ai",
        text: reply.text,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        langCode: reply.resolvedLang,
        sourceLabel: sourceBadge,
      }

      setMessages((prev) => {
        const next = [...prev, aiMsg]
        speakOutLoud(reply.text, next.length - 1, reply.resolvedLang)
        return next
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const saveCustomKey = () => {
    try {
      if (customApiKey.trim()) {
        localStorage.setItem("agrisathi_gemini_key", customApiKey.trim())
      } else {
        localStorage.removeItem("agrisathi_gemini_key")
      }
    } catch {}
    setShowKeyModal(false)
  }

  const sendWhatsAppAdvisory = () => {
    const lastAi = messages.filter((m) => m.role === "ai").pop()?.text || "AgriSathi Report"
    const body = encodeURIComponent(`Namaste AgriMithra Owner! Here is my AgriSathi Farm Advisory:\n\n${lastAi}`)
    window.open(`https://wa.me/91910071610?text=${body}`, "_blank", "noopener,noreferrer")
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#eef7ec] via-[#f7faf6] to-[#e8f3e5] font-sans flex flex-col">
      <Navbar />

      <main className="container mx-auto px-4 py-6 flex-grow max-w-4xl flex flex-col gap-4">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#174624] via-[#1e5631] to-[#287340] rounded-3xl p-5 text-white shadow-2xl border border-emerald-700/40">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="bg-white/20 backdrop-blur-md p-3.5 rounded-2xl shadow-inner border border-white/25">
                <Leaf className="w-8 h-8 text-emerald-300 drop-shadow" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl font-black tracking-tight drop-shadow-sm">
                    AgriSathi AI
                  </h1>
                  <span className="bg-emerald-400/20 text-emerald-100 border border-emerald-400/30 text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                    ಕನ್ನಡ &amp; 8 Indian Languages
                  </span>
                </div>
                <p className="text-emerald-200/90 text-sm mt-0.5 font-light">
                  🌾 Live APMC Crop Prices + Accurate Voice &amp; Agronomy AI
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 ml-auto md:ml-0">
              <Button
                onClick={() => setShowKeyModal(!showKeyModal)}
                variant="outline"
                size="sm"
                className="bg-white/10 hover:bg-white/20 text-white border-white/20 rounded-xl text-xs flex items-center gap-1.5 shadow-sm"
                title="Optional Gemini API Key"
              >
                <KeyRound className="w-3.5 h-3.5" />
                AI Key
              </Button>
              <Button
                onClick={() => handleSelectLanguage(language)}
                variant="outline"
                size="sm"
                className="bg-white/10 hover:bg-white/20 text-white border-white/20 rounded-xl text-xs flex items-center gap-1.5 shadow-sm"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear &amp; Reset Chat
              </Button>
            </div>
          </div>

          {/* Optional Gemini Key Panel */}
          {showKeyModal && (
            <div className="mt-4 bg-black/30 backdrop-blur-md rounded-2xl p-3.5 border border-white/20 flex flex-col sm:flex-row gap-2 items-center">
              <input
                type="password"
                value={customApiKey}
                onChange={(e) => setCustomApiKey(e.target.value)}
                placeholder="Optional: Paste Gemini AI Studio Key (leave blank for built-in AgriSathi engine)"
                className="flex-grow w-full rounded-xl bg-white/95 text-slate-900 px-3 py-2 text-xs focus:outline-none"
              />
              <div className="flex gap-2 shrink-0">
                <Button size="sm" onClick={saveCustomKey} className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs">
                  Save Key
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setShowKeyModal(false)} className="text-white hover:bg-white/10 rounded-xl text-xs">
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Language Selector Buttons */}
          <div className="mt-5 pt-4 border-t border-white/15">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-emerald-200 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" /> Select Language / ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ / भाषा चुनें:
              </span>
            </div>

            <div className="flex gap-1.5 flex-wrap">
              {Object.values(LANGUAGES).map((l) => {
                const isSelected = language === l.code
                return (
                  <button
                    key={l.code}
                    onClick={() => handleSelectLanguage(l.code)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                      isSelected
                        ? "bg-white text-[#174624] shadow-lg scale-105 ring-2 ring-emerald-300 font-bold"
                        : "text-emerald-100 hover:bg-white/20 border border-white/20 backdrop-blur-sm"
                    }`}
                  >
                    {isSelected && <CheckCircle2 className="w-3 h-3 text-[#174624]" />}
                    <span>{l.label}</span>
                    {l.code !== "auto" && l.code !== "en" && (
                      <span className="text-[10px] opacity-75 font-normal">({l.name})</span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Prominently Displayed Active Language & Voice Status Badge */}
          <div className="mt-4 bg-black/25 backdrop-blur-md rounded-2xl p-3 border border-white/15 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span>
              </span>
              <span className="text-emerald-100">
                Active Language:{" "}
                <strong className="text-white text-sm">
                  {activeLangConfig.label} ({activeLangConfig.name})
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-3 text-emerald-200/90 text-[11px] flex-wrap">
              <span>
                Mic: <strong>{activeLangConfig.speechLang}</strong>
              </span>
              <span>•</span>
              <span>
                Voice:{" "}
                <strong>
                  {activeMatchingVoice
                    ? activeMatchingVoice.name
                    : `${activeLangConfig.speechLang} (System TTS)`}
                </strong>
              </span>
              {isSpeaking && (
                <button
                  onClick={stopSpeaking}
                  className="bg-red-500 hover:bg-red-600 text-white px-2.5 py-0.5 rounded-lg flex items-center gap-1 text-[11px] font-medium shadow animate-pulse"
                >
                  <Square className="w-2.5 h-2.5 fill-current" /> Stop Audio
                </button>
              )}
            </div>
          </div>

          {/* Quick Query Pills — Tap to immediately ask */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {activeLangConfig.topics.map((topic) => (
              <button
                key={topic}
                onClick={() => handleUserSubmit(topic)}
                disabled={isProcessing}
                className="text-xs px-3 py-1.5 bg-white/12 hover:bg-white/25 border border-white/20 rounded-full text-emerald-50 transition-all flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
              >
                <Sparkles className="w-3 h-3 text-emerald-300" />
                {topic}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Voice / Mic Alert */}
        {speechError && (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl px-4 py-3 text-xs flex items-center justify-between gap-2 shadow-sm">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{speechError}</span>
            </div>
            <button
              onClick={() => setSpeechError(null)}
              className="text-amber-700 hover:text-amber-900 font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Chat Window */}
        <Card className="flex-grow bg-white border-none shadow-xl rounded-3xl overflow-hidden flex flex-col">
          {/* Messages Container */}
          <div
            className="flex-grow p-5 overflow-y-auto flex flex-col gap-5"
            style={{ minHeight: "420px", maxHeight: "55vh" }}
          >
            {messages.map((m, i) => {
              const isAi = m.role === "ai"
              const isCurrentlySpeaking = isSpeaking && speakingIndex === i

              return (
                <div
                  key={i}
                  className={`flex gap-3 ${
                    m.role === "user"
                      ? "flex-row-reverse ml-auto max-w-[85%]"
                      : "max-w-[88%]"
                  }`}
                >
                  <div
                    className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center shadow-sm ${
                      m.role === "user"
                        ? "bg-[#1e5631] text-white"
                        : "bg-[#edf5ee] text-[#1e5631] border border-[#c3ddc8]"
                    }`}
                  >
                    {m.role === "user" ? (
                      <User className="w-4 h-4" />
                    ) : (
                      <Bot className="w-5 h-5" />
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5 flex-grow">
                    <div
                      className={`p-4 rounded-2xl text-[14.5px] leading-relaxed shadow-sm relative group ${
                        m.role === "user"
                          ? "bg-[#1e5631] text-white rounded-tr-sm"
                          : "bg-slate-50 text-slate-800 border border-slate-200/70 rounded-tl-sm"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{m.text}</p>

                      {isAi && (
                        <div className="mt-3 pt-2 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                if (isCurrentlySpeaking) {
                                  stopSpeaking()
                                } else {
                                  speakOutLoud(m.text, i, m.langCode)
                                }
                              }}
                              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all font-medium ${
                                isCurrentlySpeaking
                                  ? "bg-red-100 text-red-700 hover:bg-red-200 animate-pulse"
                                  : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200/60"
                              }`}
                            >
                              {isCurrentlySpeaking ? (
                                <>
                                  <VolumeX className="w-3.5 h-3.5" /> Stop Speaking
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3.5 h-3.5" />{" "}
                                  {m.langCode === "kn" ? "ಧ್ವನಿಯಲ್ಲಿ ಕೇಳಿ" : "Read Aloud"}
                                </>
                              )}
                            </button>
                            {m.sourceLabel && (
                              <span className="text-[10px] bg-slate-200/70 text-slate-600 px-2 py-0.5 rounded-full font-medium">
                                {m.sourceLabel}
                              </span>
                            )}
                          </div>

                          <span className="text-[11px] text-slate-400">
                            {m.timestamp}
                          </span>
                        </div>
                      )}
                    </div>

                    {m.role === "user" && m.timestamp && (
                      <span className="text-[11px] text-slate-400 text-right pr-1">
                        {m.timestamp}
                      </span>
                    )}
                  </div>
                </div>
              )
            })}

            {/* Processing & Live Listening Indicator */}
            {(isProcessing || isListening) && (
              <div className="flex gap-3 max-w-[85%]">
                <div className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center bg-[#edf5ee] text-[#1e5631] border border-[#c3ddc8]">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="p-4 rounded-2xl rounded-tl-sm bg-slate-50 border border-slate-200 text-slate-600 flex items-center gap-3 text-sm">
                  {isListening ? (
                    <>
                      <span className="flex gap-1">
                        {[0, 1, 2].map((d) => (
                          <span
                            key={d}
                            className="w-2.5 h-2.5 bg-red-500 rounded-full animate-bounce"
                            style={{ animationDelay: `${d * 150}ms` }}
                          />
                        ))}
                      </span>
                      <div className="flex flex-col">
                        <span className="font-semibold text-red-600 flex items-center gap-1">
                          <Mic className="w-3.5 h-3.5" /> Listening in{" "}
                          {activeLangConfig.label} ({activeLangConfig.speechLang})...
                        </span>
                        <span className="italic text-slate-700 text-xs mt-0.5">
                          {transcript
                            ? `"${transcript}"`
                            : "Speak now into your microphone..."}
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <span className="w-4 h-4 border-2 border-[#1e5631] border-t-transparent rounded-full animate-spin" />
                      <span className="italic">
                        {language === "kn"
                          ? "ಕೃಷಿ ಮಾಹಿತಿ ಮತ್ತು ಮಾರುಕಟ್ಟೆ ದರ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ..."
                          : `Analyzing query in ${activeLangConfig.name}...`}
                      </span>
                    </>
                  )}
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Input Controls */}
          <div className="border-t border-slate-200/80 bg-slate-50 p-4">
            <div className="flex flex-col gap-3">
              {/* Text Input Row */}
              <div className="flex gap-2 items-end bg-white rounded-2xl border border-slate-300 shadow-sm p-2 focus-within:border-[#1e5631] focus-within:ring-2 focus-within:ring-[#1e5631]/20 transition-all">
                <textarea
                  ref={textareaRef}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={2}
                  placeholder={activeLangConfig.placeholder}
                  disabled={isProcessing || isListening}
                  className="flex-grow resize-none bg-transparent text-slate-800 placeholder-slate-400 text-sm leading-relaxed focus:outline-none px-2 py-1 disabled:opacity-60"
                />
                <button
                  onClick={handleTextSubmit}
                  disabled={!inputText.trim() || isProcessing || isListening}
                  className="flex-shrink-0 w-10 h-10 rounded-xl bg-[#1e5631] hover:bg-[#287340] text-white flex items-center justify-center shadow-md transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
                  title="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>

              {/* Bottom Actions Row */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex gap-2 flex-wrap">
                  {/* Voice Button */}
                  <button
                    onClick={toggleListen}
                    disabled={isProcessing}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-sm disabled:opacity-50 ${
                      isListening
                        ? "bg-red-500 text-white hover:bg-red-600 animate-pulse ring-2 ring-red-300"
                        : "bg-[#edf5ee] text-[#1e5631] hover:bg-[#d5ecd9] border border-[#c3ddc8]"
                    }`}
                  >
                    {isListening ? (
                      <MicOff className="w-4 h-4" />
                    ) : (
                      <Mic className="w-4 h-4" />
                    )}
                    {isListening
                      ? "Stop Listening"
                      : `Speak (${activeLangConfig.label})`}
                  </button>

                  {/* WhatsApp Owner Connect */}
                  <button
                    onClick={sendWhatsAppAdvisory}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium bg-[#25D366] text-white hover:bg-[#1ebe5d] shadow-sm transition-all"
                    title={`Send advisory to Owner on WhatsApp (${OWNER_WHATSAPP_DISPLAY})`}
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    WhatsApp Owner
                  </button>
                </div>

                <div className="text-xs text-slate-500 flex items-center gap-2">
                  <span className="flex items-center gap-1 font-medium text-emerald-800">
                    <Globe className="w-3.5 h-3.5 text-emerald-600" />
                    {activeLangConfig.label} ({activeLangConfig.name})
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                    Auto Voice
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Footer info */}
        <div className="text-center text-xs text-slate-500 pb-2">
          AgriSathi AI • 100% Kannada + Multilingual Agronomy &amp; Live Govt. Agmarknet Rates • Kisan Helpline: <strong>1800-180-1551</strong>
        </div>
      </main>
    </div>
  )
}
