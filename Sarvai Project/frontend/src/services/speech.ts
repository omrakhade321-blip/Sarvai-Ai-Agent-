// Web Speech API wrapper for Multilingual Speech-to-Text and Text-to-Speech

export class SpeechHandler {
  private static recognition: any = null;

  public static isSpeechRecognitionSupported(): boolean {
    return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
  }

  public static isSpeechSynthesisSupported(): boolean {
    return 'speechSynthesis' in window;
  }

  public static startListening(
    language: string,
    onResult: (transcript: string) => void,
    onError: (err: any) => void,
    onEnd: () => void
  ) {
    if (!this.isSpeechRecognitionSupported()) {
      onError('Speech recognition is not supported in this browser.');
      return;
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    this.recognition = new SpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.interimResults = true;

    // Language mapping
    if (language === 'hi') {
      this.recognition.lang = 'hi-IN';
    } else if (language === 'mr') {
      this.recognition.lang = 'mr-IN';
    } else {
      this.recognition.lang = 'en-IN';
    }

    this.recognition.onresult = (event: any) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      onResult(finalTranscript);
    };

    this.recognition.onerror = (event: any) => {
      onError(event.error);
    };

    this.recognition.onend = () => {
      onEnd();
    };

    try {
      this.recognition.start();
    } catch (e) {
      console.warn("Recognition already active or blocked:", e);
    }
  }

  public static stopListening() {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {}
    }
  }

  public static speak(text: string, language: string = 'en', onComplete?: () => void) {
    if (!this.isSpeechSynthesisSupported()) return;

    // Stop previous utterance
    window.speechSynthesis.cancel();

    // Clean markdown formatting before speaking
    const cleanText = text
      .replace(/[*#_`>\[\]]/g, '')
      .replace(/\(.*?\)/g, '')
      .replace(/---+/g, '')
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 0.95; // slightly slower for better accessibility
    utterance.pitch = 1.0;

    // Pick appropriate voice
    const voices = window.speechSynthesis.getVoices();
    let targetLangCode = 'en-IN';
    if (language === 'hi') targetLangCode = 'hi-IN';
    if (language === 'mr') targetLangCode = 'mr-IN';

    const matchedVoice = voices.find((v) => v.lang.includes(targetLangCode) || v.lang.includes(language));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    if (onComplete) {
      utterance.onend = () => onComplete();
      utterance.onerror = () => onComplete();
    }

    window.speechSynthesis.speak(utterance);
  }

  public static stopSpeaking() {
    if (this.isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
  }
}

