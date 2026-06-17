/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, SimplificationResult, UserProfile, HealthTwinProfile } from '../types';
import { Send, Sparkles, Mic, MicOff, Volume2, VolumeX, MessageSquare, AlertCircle, Bot } from 'lucide-react';

interface TutorChatProps {
  originalText: string;
  analysis: SimplificationResult;
  profile: UserProfile;
  healthTwin?: HealthTwinProfile;
}

export const TutorChat: React.FC<TutorChatProps> = ({ originalText, analysis, profile, healthTwin }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isBotTyping, setIsBotTyping] = useState(false);
  
  // Voice Input (Speech to Text) States
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  
  // Voice Output (Speech Synthesis) State
  const [activeVoiceMessageId, setActiveVoiceMessageId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize with a custom welcome message based on the document analyzed
  useEffect(() => {
    const welcomeText = `Hello! I am your personal medical literacy tutor. I have completely translated your report into a simplified explanation tailored for a **${profile.educationLevel}** profile in **${profile.language}**.

Ask me any follow-up questions you might have about:
- Your lab results, medications, or doctor sig codes.
- Everyday analogies clarifying how these biomarkers function.
- Lifestyle, dietary steps, and immediate red warnings.

What would you like to clarify first?`;
    
    setMessages([
      {
        id: 'welcome',
        role: 'model',
        text: welcomeText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, [analysis, profile]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isBotTyping]);

  // Stop reading aloud on unmount
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Set up Speech Recognition (Voice Input)
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = profile.language.includes('Spanish') ? 'es-ES' : profile.language.includes('Hindi') ? 'hi-IN' : 'en-US';

      rec.onstart = () => {
        setIsListening(true);
        setSpeechError(null);
      };

      rec.onresult = (e: any) => {
        const transcript = e.results[0][0].transcript;
        setInputMessage((prev) => (prev ? prev + ' ' + transcript : transcript));
      };

      rec.onerror = (e: any) => {
        console.error('Speech recognition error', e);
        setSpeechError(`Speech recognition failed: ${e.error}`);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, [profile.language]);

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert("Voice recognition is not fully supported in your current browser session. Try pasting your text or typing directly.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Voice Output: Read aloud using SpeechSynthesis
  const toggleVoiceOutput = (msgId: string, textToRead: string) => {
    if (!window.speechSynthesis) {
      alert("Text-to-speech is not supported in this browser.");
      return;
    }

    if (activeVoiceMessageId === msgId) {
      window.speechSynthesis.cancel();
      setActiveVoiceMessageId(null);
    } else {
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(textToRead.replace(/[*#`_]/g, ''));
      
      // Attempt to find a suitable voice matching the profile language
      const voices = window.speechSynthesis.getVoices();
      if (profile.language.includes('Spanish')) {
        const esVoice = voices.find(v => v.lang.startsWith('es'));
        if (esVoice) utterance.voice = esVoice;
      } else if (profile.language.includes('Hindi')) {
        const hiVoice = voices.find(v => v.lang.startsWith('hi'));
        if (hiVoice) utterance.voice = hiVoice;
      } else if (profile.language.includes('French')) {
        const frVoice = voices.find(v => v.lang.startsWith('fr'));
        if (frVoice) utterance.voice = frVoice;
      }

      utterance.onend = () => {
        setActiveVoiceMessageId(null);
      };
      
      utterance.onerror = () => {
        setActiveVoiceMessageId(null);
      };

      setActiveVoiceMessageId(msgId);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = inputMessage.trim();
    if (!query) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substring(7),
      role: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsBotTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          originalReport: originalText,
          analysisResult: analysis,
          history: messages,
          message: query,
          profile,
          healthTwin
        })
      });

      if (!response.ok) {
        throw new Error('Follow-up server endpoint returned an error.');
      }

      const data = await response.json();
      
      const botMsg: ChatMessage = {
        id: Math.random().toString(36).substring(7),
        role: 'model',
        text: data.text || "I was unable to analyze this inquiry. Could you please rephrase?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: 'error-' + Date.now(),
          role: 'model',
          text: "⚠️ Sorry, I had trouble communicating with the server tutor. Please try resubmitting your inquiry.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsBotTyping(false);
    }
  };

  return (
    <div className="bg-black/40 rounded-2xl border border-white/10 shadow-md flex flex-col h-[520px] overflow-hidden backdrop-blur-md">
      {/* Header */}
      <div className="bg-[#120803]/80 px-4 py-3 flex items-center justify-between text-white border-b border-brand-500/20">
        <div className="flex items-center gap-2">
          <div className="bg-brand-500/20 p-1.5 rounded-lg border border-brand-500/30">
            <Bot className="w-4 h-4 text-brand-400" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold tracking-wide">Interactive Dialogue Tutor</h4>
            <div className="text-[10px] text-brand-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse inline-block" />
              Empathetic Medical Guide • {profile.language}
            </div>
          </div>
        </div>
        <div className="text-[10px] bg-brand-500/20 text-brand-300 border border-brand-500/35 font-bold px-2 py-0.5 rounded uppercase select-none">
          Adapt Level: {profile.educationLevel}
        </div>
      </div>

      {/* Safety warning */}
      <div className="bg-[#1c0f05]/95 p-2 border-b border-brand-500/20 flex gap-2 items-center text-[10px] text-brand-100 select-none">
        <AlertCircle className="w-3.5 h-3.5 text-brand-500 shrink-0" />
        <span className="italic leading-normal">
          This dialogue is for active patient education. Only your carded clinical doctor holds diagnostic clearance.
        </span>
      </div>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/20">
        {messages.map((msg) => {
          const isModel = msg.role === 'model';
          return (
            <div key={msg.id} className={`flex gap-3 max-w-[85%] ${isModel ? '' : 'ml-auto flex-row-reverse'}`}>
              
              {/* Avatar indicator */}
              <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-[10px] ${
                isModel ? 'bg-brand-950 border border-brand-500/30 text-brand-400' : 'bg-brand-500'
              }`}>
                {isModel ? 'AI' : 'Me'}
              </div>

              {/* Message bubble */}
              <div className={`p-3.5 rounded-2xl relative group ${
                isModel 
                  ? 'bg-[#120a05] text-zinc-100 border border-brand-500/15 rounded-tl-none shadow-xs' 
                  : 'bg-brand-500 text-white rounded-tr-none'
              }`}>
                {/* Paragraph wrapper representing formatted markup */}
                <p className="text-xs leading-relaxed whitespace-pre-line font-medium">{msg.text}</p>
                
                {/* Utilities row */}
                <div className={`mt-2 flex items-center justify-between gap-4 border-t pt-1.5 ${isModel ? 'border-brand-500/10' : 'border-white/10'}`}>
                  <span className={`text-[9px] ${isModel ? 'text-gray-400' : 'text-brand-100'}`}>
                    {msg.timestamp}
                  </span>
                  
                  {isModel && (
                    <button
                      onClick={() => toggleVoiceOutput(msg.id, msg.text)}
                      className={`p-1.5 rounded-lg text-gray-400 hover:text-brand-500 hover:bg-white/5 transition-colors pointer-cursor flex items-center gap-1`}
                      title={activeVoiceMessageId === msg.id ? "Stop Narrator" : "Listen Aloud (Text to Speech)"}
                    >
                      {activeVoiceMessageId === msg.id ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5 text-brand-500 animate-pulse" />
                          <span className="text-[9px] font-bold text-brand-500">Stop Reading</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span className="text-[9px] font-semibold">Read Aloud</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Typing indicator */}
        {isBotTyping && (
          <div className="flex gap-3 max-w-[80%]">
            <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-brand-400 bg-brand-950 border border-brand-500/35 font-bold text-[10px]">
              AI
            </div>
            <div className="bg-[#120a05] text-gray-400 border border-brand-500/15 p-3 rounded-2xl rounded-tl-none flex items-center gap-1 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input zone */}
      <form onSubmit={handleSendMessage} className="p-3 border-t border-white/10 bg-black/45 space-y-2">
        {speechError && (
          <div className="text-[10px] text-red-300 font-semibold bg-red-950/40 p-1.5 rounded border border-red-500/30">
            {speechError}
          </div>
        )}
        
        <div className="flex items-center gap-2">
          {/* Audio Input Button */}
          <button
            type="button"
            onClick={toggleVoiceInput}
            className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-center shrink-0 ${
              isListening
                ? 'bg-red-950/40 text-red-400 border-red-500/50 animate-pulse ring-4 ring-red-500/10'
                : 'bg-black/40 text-gray-300 border-white/10 hover:border-brand-500/30 hover:text-brand-500'
            }`}
            title={isListening ? "Listening... Click to stop" : "Use Voice Input (Speech to Text)"}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          {/* Typing Area */}
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder={isListening ? "Listening... Speak now..." : "Ask follow-up doctor query (e.g., 'What is microcytic anemia?')..."}
            disabled={isBotTyping}
            className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 text-white disabled:opacity-50 font-medium"
          />

          <button
            type="submit"
            disabled={isBotTyping || !inputMessage.trim()}
            className="bg-brand-500 hover:bg-brand-600 disabled:opacity-30 disabled:cursor-not-allowed text-white p-2 rounded-xl transition-all shadow-xs cursor-pointer flex items-center justify-center shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
