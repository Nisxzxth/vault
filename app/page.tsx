'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Fingerprint, 
  ArrowRight, 
  Check, 
  Lock, 
  Unlock,
  AlertCircle,
  RefreshCcw,
  Circle,
  Loader2
} from 'lucide-react'

export default function SecurityGauntlet() {
  const [step, setStep] = useState(0)
  const [pin, setPin] = useState<string[]>([])
  const [isError, setIsError] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const completeStep = (digit: string) => {
    const newPin = [...pin, digit]
    setPin(newPin)
    if (step < 5) {
      setStep(step + 1)
    } else {
      verifyVault(newPin.join(''))
    }
  }

  const verifyVault = async (finalPin: string) => {
    setIsLoading(true)
    setIsError(false)

    try {
      const res = await fetch('/api/auth/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: finalPin }),
      })

      if (!res.ok) throw new Error('Unauthorized')

      // Success State
      setStep(6) 
      setTimeout(() => router.push('/dashboard'), 1500)
    } catch (err) {
      setIsError(true)
      // Reset after showing error
      setTimeout(() => {
        setStep(0)
        setPin([])
        setIsError(false)
      }, 2000)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white text-[#37352F] flex flex-col items-center justify-center p-6 font-sans select-none">
      
      <div className="w-full max-w-[400px] relative">
        
        {/* Loading Overlay */}
        <AnimatePresence>
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 bg-white/60 backdrop-blur-[1px] flex items-center justify-center"
            >
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="animate-spin text-[#37352F]" size={24} />
                <span className="text-xs font-medium text-[#787774]">Authenticating...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Notion Style Header */}
        <div className="flex items-center gap-3 mb-8 px-1">
          <div className="p-2 bg-[#F7F6F3] rounded-md border border-[#E9E8E4]">
            {step === 6 ? <Unlock size={18} /> : <Lock size={18} />}
          </div>
          <div className="flex-1">
            <h1 className="text-[14px] font-semibold leading-tight">Identity Verification</h1>
            <p className="text-[12px] text-[#787774]">Secure Access Required</p>
          </div>
          {/* Step Counter */}
          <span className="text-[11px] font-mono text-[#ACABA9] bg-[#F7F6F3] px-2 py-1 rounded border border-[#E9E8E4]">
            {step < 6 ? `${step + 1}/6` : 'OK'}
          </span>
        </div>

        {/* Content Box */}
        <div className="min-h-[300px] flex flex-col">
          <AnimatePresence mode="wait">
            {isError ? (
              <motion.div key="error" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center py-12 border border-[#EB5757]/20 bg-[#FEF5F5] rounded-xl">
                <AlertCircle size={28} className="text-[#EB5757] mb-3" />
                <p className="text-sm font-semibold text-[#EB5757]">Access Denied</p>
                <p className="text-[12px] text-[#EB5757]/70 mt-1">Invalid security sequence</p>
              </motion.div>
            ) : step === 0 ? (
              <StepWrapper key="s1" title="Biometric Authorization" sub="Hold to scan the first security fragment.">
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onPointerDown={(e) => {
                    const t = setTimeout(() => completeStep("1"), 1200)
                    e.currentTarget.onpointerup = () => clearTimeout(t)
                  }}
                  className="w-full h-32 border border-[#E9E8E4] rounded-xl flex items-center justify-center hover:bg-[#F7F6F3] transition-colors group relative overflow-hidden"
                >
                  <Fingerprint size={44} strokeWidth={1.2} className="relative z-10" />
                  {/* Subtle fill animation */}
                  <motion.div 
                    initial={{ y: "100%" }}
                    whileTap={{ y: 0 }}
                    transition={{ duration: 1.2, ease: "linear" }}
                    className="absolute inset-0 bg-[#F1F1EF]"
                  />
                </motion.button>
              </StepWrapper>

            ) : step === 1 ? (
              <StepWrapper key="s2" title="Human Consistency" sub="Verify you are initiating this request.">
                <button 
                  onClick={() => completeStep("2")}
                  className="w-full flex items-center justify-between p-4 bg-white border border-[#E9E8E4] rounded-lg shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:bg-[#F7F6F3] transition-all"
                >
                  <span className="text-sm font-medium">I confirm this request</span>
                  <div className="w-5 h-5 border border-[#D3D2CE] rounded flex items-center justify-center">
                    <Check size={14} className="text-[#37352F]" />
                  </div>
                </button>
              </StepWrapper>

            ) : step === 2 ? (
              <StepWrapper key="s3" title="Sync Rotation" sub="Align the security dial to proceed.">
                <div className="flex justify-center py-4">
                  <motion.button 
                    animate={{ rotate: pin.length * 90 }}
                    onClick={() => completeStep("3")}
                    className="p-8 border border-[#E9E8E4] rounded-full hover:border-[#37352F] transition-colors"
                  >
                    <RefreshCcw size={32} strokeWidth={1.5} />
                  </motion.button>
                </div>
              </StepWrapper>

            ) : step === 3 ? (
              <StepWrapper key="s4" title="Sequence Slide" sub="Complete the motion to authorize digit 4.">
                <div className="relative h-14 bg-[#F7F6F3] rounded-xl border border-[#E9E8E4] p-1.5">
                  <motion.div 
                    drag="x"
                    dragConstraints={{ left: 0, right: 310 }}
                    onDragEnd={(_, info) => { if (info.offset.x > 220) completeStep("4") }}
                    className="w-11 h-full bg-white border border-[#D3D2CE] rounded-lg shadow-sm flex items-center justify-center cursor-grab active:cursor-grabbing hover:border-[#37352F]"
                  >
                    <ArrowRight size={18} />
                  </motion.div>
                </div>
              </StepWrapper>

            ) : step === 4 ? (
              <StepWrapper key="s5" title="Node Integrity" sub="Identify the active system node.">
                 <div className="grid grid-cols-3 gap-3">
                    {[0, 1, 2].map((i) => (
                      <button 
                        key={i}
                        onClick={() => i === 1 && completeStep("5")}
                        className={`h-14 border rounded-xl transition-all ${i === 1 ? 'border-[#37352F] bg-[#37352F] text-white shadow-md' : 'border-[#E9E8E4] bg-white hover:bg-[#F7F6F3]'}`}
                      >
                        {i === 1 ? <Check size={20} className="mx-auto" /> : <Circle size={8} className="mx-auto opacity-10" />}
                      </button>
                    ))}
                 </div>
              </StepWrapper>

            ) : step === 5 ? (
              <StepWrapper key="s6" title="Final Passcode" sub="Enter the manual override character.">
                <input 
                  autoFocus
                  type="text"
                  maxLength={1}
                  onChange={(e) => completeStep(e.target.value)}
                  className="w-full bg-[#F7F6F3] border border-[#E9E8E4] rounded-xl py-5 text-center text-3xl font-mono focus:border-[#37352F] focus:bg-white outline-none transition-all shadow-inner"
                />
              </StepWrapper>

            ) : (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-10">
                 <div className="w-16 h-16 bg-[#37352F] text-white rounded-[20px] flex items-center justify-center mx-auto mb-5 shadow-lg">
                   <Unlock size={32} />
                 </div>
                 <h2 className="text-[17px] font-bold tracking-tight">Access Authorized</h2>
                 <p className="text-[13px] text-[#787774] mt-2">Connecting to workspace...</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Navigation Hints */}
        <div className="mt-12 flex justify-between items-center opacity-40 hover:opacity-100 transition-opacity">
          <div className="flex gap-1.5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className={`h-1 rounded-full transition-all ${i < pin.length ? 'w-4 bg-[#37352F]' : 'w-1.5 bg-[#D3D2CE]'}`} />
            ))}
          </div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-[#787774]">End-to-End Encrypted</span>
        </div>
      </div>
    </div>
  )
}

function StepWrapper({ children, title, sub }: { children: React.ReactNode, title: string, sub: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 10 }} 
      animate={{ opacity: 1, x: 0 }} 
      exit={{ opacity: 0, x: -10 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col gap-6"
    >
      <div className="space-y-1">
        <h2 className="text-[15px] font-bold text-[#37352F] tracking-tight">{title}</h2>
        <p className="text-[13px] text-[#787774] leading-snug">{sub}</p>
      </div>
      <div className="w-full">
        {children}
      </div>
    </motion.div>
  )
}