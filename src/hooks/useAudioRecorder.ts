import { useState, useRef, useCallback, useEffect } from "react";
import { usePrivacyStore } from "@/store";

interface UseAudioRecorderReturn {
  isRecording: boolean;
  isPaused: boolean;
  audioData: number[];
  duration: number;
  speechRate: number;
  audioBlob: string | null;
  permissionError: string | null;
  startRecording: () => Promise<boolean>;
  stopRecording: () => Promise<string | null>;
  pauseRecording: () => void;
  resumeRecording: () => void;
  toggleRecording: () => void;
  clearRecording: () => void;
}

export function useAudioRecorder(): UseAudioRecorderReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [audioData, setAudioData] = useState<number[]>([]);
  const [duration, setDuration] = useState(0);
  const [speechRate, setSpeechRate] = useState(0);
  const [audioBlob, setAudioBlob] = useState<string | null>(null);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  const { saveRecordings } = usePrivacyStore();

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number | null>(null);
  const durationRef = useRef<number | null>(null);
  const lastSpeechCheckRef = useRef<number>(0);

  const updateWaveform = useCallback(() => {
    if (!analyserRef.current) return;

    const analyser = analyserRef.current;
    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(dataArray);

    const step = Math.floor(dataArray.length / 40);
    const waveform: number[] = [];
    for (let i = 0; i < 40; i++) {
      const value = dataArray[i * step] / 255;
      waveform.push(Math.max(0.1, value));
    }
    setAudioData(waveform);

    const avgVolume = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
    if (avgVolume > 30) {
      const now = Date.now();
      if (now - lastSpeechCheckRef.current > 1000) {
        setSpeechRate(100 + Math.floor(avgVolume * 1.5));
        lastSpeechCheckRef.current = now;
      }
    }

    animationRef.current = requestAnimationFrame(updateWaveform);
  }, []);

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        resolve(result);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const startRecording = useCallback(async (): Promise<boolean> => {
    try {
      setPermissionError(null);
      audioChunksRef.current = [];
      setAudioBlob(null);

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      streamRef.current = stream;

      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioContext;

      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        if (saveRecordings) {
          const base64 = await blobToBase64(audioBlob);
          setAudioBlob(base64);
        } else {
          setAudioBlob(null);
        }
      };

      mediaRecorder.start(100);
      setIsRecording(true);
      setIsPaused(false);
      setDuration(0);
      setAudioData(Array(40).fill(0.1));

      updateWaveform();

      durationRef.current = window.setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);

      return true;
    } catch (error: any) {
      console.error("录音启动失败:", error);
      if (error.name === "NotAllowedError") {
        setPermissionError("麦克风权限被拒绝，请在浏览器设置中允许访问麦克风");
      } else if (error.name === "NotFoundError") {
        setPermissionError("未检测到麦克风设备");
      } else {
        setPermissionError(`录音启动失败: ${error.message}`);
      }
      return false;
    }
  }, [saveRecordings, updateWaveform]);

  const stopRecording = useCallback(async (): Promise<string | null> => {
    return new Promise((resolve) => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.onstop = async () => {
          const audioBlobResult = new Blob(audioChunksRef.current, { type: "audio/webm" });
          let result: string | null = null;
          
          if (saveRecordings) {
            result = await blobToBase64(audioBlobResult);
            setAudioBlob(result);
          } else {
            setAudioBlob(null);
          }

          cleanup();
          resolve(result);
        };
        mediaRecorderRef.current.stop();
      } else {
        cleanup();
        resolve(null);
      }
    });
  }, [saveRecordings]);

  const cleanup = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    if (durationRef.current) {
      clearInterval(durationRef.current);
      durationRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setIsRecording(false);
    setIsPaused(false);
    setSpeechRate(0);
    mediaRecorderRef.current = null;
    analyserRef.current = null;
    audioChunksRef.current = [];
  }, []);

  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      if (durationRef.current) {
        clearInterval(durationRef.current);
        durationRef.current = null;
      }
    }
  }, []);

  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "paused") {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      updateWaveform();
      durationRef.current = window.setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    }
  }, [updateWaveform]);

  const toggleRecording = useCallback(() => {
    if (isRecording && !isPaused) {
      pauseRecording();
    } else if (isPaused) {
      resumeRecording();
    } else {
      startRecording();
    }
  }, [isRecording, isPaused, pauseRecording, resumeRecording, startRecording]);

  const clearRecording = useCallback(() => {
    cleanup();
    setAudioBlob(null);
    setAudioData([]);
    setDuration(0);
  }, [cleanup]);

  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (durationRef.current) clearInterval(durationRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  return {
    isRecording,
    isPaused,
    audioData,
    duration,
    speechRate,
    audioBlob,
    permissionError,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    toggleRecording,
    clearRecording,
  };
}
