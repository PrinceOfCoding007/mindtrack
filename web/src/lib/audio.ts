/**
 * Audio utilities for music playback and fade effects
 * CRITICAL: Music plays ONLY during reflection mode
 */

export class AudioPlayer {
  private audio: HTMLAudioElement | null = null;
  private fadeInterval: number | null = null;

  constructor(audioSrc: string) {
    this.audio = new Audio(audioSrc);
    this.audio.loop = false; // NEVER loop music
  }

  /**
   * Fade in audio gradually
   */
  async fadeIn(duration: number = 2000): Promise<void> {
    if (!this.audio) return;

    this.audio.volume = 0;
    this.audio.play();

    return new Promise((resolve) => {
      const steps = 50;
      const stepDuration = duration / steps;
      const volumeStep = 1 / steps;
      let currentStep = 0;

      this.fadeInterval = window.setInterval(() => {
        if (!this.audio) {
          this.clearFadeInterval();
          resolve();
          return;
        }

        currentStep++;
        this.audio.volume = Math.min(currentStep * volumeStep, 1);

        if (currentStep >= steps) {
          this.clearFadeInterval();
          resolve();
        }
      }, stepDuration);
    });
  }

  /**
   * Fade out audio gradually and stop
   */
  async fadeOut(duration: number = 3000): Promise<void> {
    if (!this.audio) return;

    const startVolume = this.audio.volume;

    return new Promise((resolve) => {
      const steps = 50;
      const stepDuration = duration / steps;
      const volumeStep = startVolume / steps;
      let currentStep = 0;

      this.fadeInterval = window.setInterval(() => {
        if (!this.audio) {
          this.clearFadeInterval();
          resolve();
          return;
        }

        currentStep++;
        this.audio.volume = Math.max(startVolume - currentStep * volumeStep, 0);

        if (currentStep >= steps) {
          this.clearFadeInterval();
          this.audio.pause();
          this.audio.currentTime = 0; // Reset to start
          resolve();
        }
      }, stepDuration);
    });
  }

  /**
   * Play audio immediately without fade
   */
  play(): void {
    if (this.audio) {
      this.audio.volume = 1;
      this.audio.play();
    }
  }

  /**
   * Stop audio immediately
   */
  stop(): void {
    if (this.audio) {
      this.clearFadeInterval();
      this.audio.pause();
      this.audio.currentTime = 0;
      this.audio.volume = 0;
    }
  }

  /**
   * Get current playback state
   */
  isPlaying(): boolean {
    return this.audio ? !this.audio.paused : false;
  }

  /**
   * Clean up resources
   */
  destroy(): void {
    this.stop();
    this.clearFadeInterval();
    if (this.audio) {
      this.audio.src = '';
      this.audio = null;
    }
  }

  private clearFadeInterval(): void {
    if (this.fadeInterval !== null) {
      clearInterval(this.fadeInterval);
      this.fadeInterval = null;
    }
  }
}

/**
 * Record audio from microphone for voice input
 */
export class AudioRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];

  async startRecording(): Promise<void> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaRecorder = new MediaRecorder(stream);
      this.audioChunks = [];

      this.mediaRecorder.ondataavailable = (event) => {
        this.audioChunks.push(event.data);
      };

      this.mediaRecorder.start();
    } catch (error) {
      console.error('Failed to start recording:', error);
      throw new Error('Microphone access denied');
    }
  }

  async stopRecording(): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder) {
        reject(new Error('No active recording'));
        return;
      }

      this.mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(this.audioChunks, { type: 'audio/wav' });
        const base64 = await this.blobToBase64(audioBlob);
        
        // Clean up
        if (this.mediaRecorder?.stream) {
          this.mediaRecorder.stream.getTracks().forEach(track => track.stop());
        }
        
        resolve(base64);
      };

      this.mediaRecorder.stop();
    });
  }

  isRecording(): boolean {
    return this.mediaRecorder?.state === 'recording';
  }

  private async blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
}
