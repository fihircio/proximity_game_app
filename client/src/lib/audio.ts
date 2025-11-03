export class AudioManager {
  private static instance: AudioManager;
  private audioContext: AudioContext | null = null;
  private backgroundMusic: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;
  private musicGainNode: GainNode | null = null;

  private constructor() {
    // Initialize audio context on first user interaction
    this.initAudioContext();
  }

  public static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  private initAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.gainNode = this.audioContext.createGain();
      this.musicGainNode = this.audioContext.createGain();
      
      this.gainNode.connect(this.audioContext.destination);
      this.musicGainNode.connect(this.audioContext.destination);
      
      // Set default volumes
      this.gainNode.gain.value = 0.3; // Sound effects volume
      this.musicGainNode.gain.value = 0.1; // Background music volume
    } catch (error) {
      console.error('Failed to initialize audio context:', error);
    }
  }

  // Play a tone with specified frequency and duration
  public playTone(frequency: number, duration: number, type: OscillatorType = 'sine') {
    if (!this.audioContext || !this.gainNode) return;

    const oscillator = this.audioContext.createOscillator();
    const envelope = this.audioContext.createGain();
    
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    
    // Connect nodes
    oscillator.connect(envelope);
    envelope.connect(this.gainNode);
    
    // Envelope to prevent clicking
    const now = this.audioContext.currentTime;
    envelope.gain.setValueAtTime(0, now);
    envelope.gain.linearRampToValueAtTime(0.3, now + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.01, now + duration);
    
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  // Play timer start sound
  public playTimerStart() {
    // Ascending tones to indicate start
    this.playTone(440, 0.1); // A4
    setTimeout(() => this.playTone(554, 0.1), 100); // C#5
    setTimeout(() => this.playTone(659, 0.2), 200); // E5
  }

  // Play timer stop sound
  public playTimerStop() {
    // Descending tones to indicate stop
    this.playTone(659, 0.1); // E5
    setTimeout(() => this.playTone(554, 0.1), 100); // C#5
    setTimeout(() => this.playTone(440, 0.2), 200); // A4
  }

  // Play high score achievement sound
  public playHighScore() {
    // Celebration fanfare
    const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
    notes.forEach((freq, index) => {
      setTimeout(() => this.playTone(freq, 0.3, 'square'), index * 100);
    });
  }

  // Play prize won sound
  public playPrizeWon(isMainPrize: boolean) {
    if (isMainPrize) {
      // Main prize - more elaborate celebration
      this.playHighScore();
      setTimeout(() => {
        const notes = [1047, 1319, 1568]; // C6, E6, G6
        notes.forEach((freq, index) => {
          setTimeout(() => this.playTone(freq, 0.2, 'triangle'), index * 80);
        });
      }, 500);
    } else {
      // Consolation prize - simpler sound
      this.playTone(523, 0.2); // C5
      setTimeout(() => this.playTone(659, 0.2), 150); // E5
    }
  }

  // Start dynamic background music
  public startBackgroundMusic() {
    if (!this.audioContext || !this.musicGainNode || this.backgroundMusic) return;

    // Create a simple ambient background track
    const oscillator = this.audioContext.createOscillator();
    const lfo = this.audioContext.createOscillator();
    const lfoGain = this.audioContext.createGain();
    
    oscillator.type = 'sine';
    oscillator.frequency.value = 110; // Low A note
    
    lfo.type = 'sine';
    lfo.frequency.value = 0.5; // Slow modulation
    lfoGain.gain.value = 20; // Modulation depth
    
    // Connect LFO to oscillator frequency for vibrato effect
    lfo.connect(lfoGain);
    lfoGain.connect(oscillator.frequency);
    
    oscillator.connect(this.musicGainNode);
    
    oscillator.start();
    lfo.start();
    
    this.backgroundMusic = oscillator;
  }

  // Stop background music
  public stopBackgroundMusic() {
    if (this.backgroundMusic) {
      this.backgroundMusic.stop();
      this.backgroundMusic = null;
    }
  }

  // Play countdown tick sound
  public playTickSound() {
    this.playTone(800, 0.05, 'square');
  }

  // Resume audio context if suspended (required by some browsers)
  public resumeAudio() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  // Set master volume
  public setVolume(volume: number) {
    if (this.gainNode) {
      this.gainNode.gain.value = Math.max(0, Math.min(1, volume));
    }
  }

  // Set music volume
  public setMusicVolume(volume: number) {
    if (this.musicGainNode) {
      this.musicGainNode.gain.value = Math.max(0, Math.min(1, volume));
    }
  }
}

// Export singleton instance
export const audioManager = AudioManager.getInstance();