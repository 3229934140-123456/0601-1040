import { useState, useRef, useCallback, useEffect } from "react";

export function useAudioRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [audioData, setAudioData] = useState<number[]>([]);
  const [duration, setDuration] = useState(0);
  const [speechRate, setSpeechRate] = useState(0);
  const animationRef = useRef<number | null>(null);
  const durationRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const generateWaveform = useCallback(() => {
    const data: number[] = [];
    for (let i = 0; i < 60; i++) {
      data.push(Math.random() * 0.8 + 0.2);
    }
    setAudioData(data);

    const updateWaveform = () => {
      setAudioData((prev) => {
        const newData = [...prev.slice(1)];
        newData.push(Math.random() * 0.8 + 0.2);
        return newData;
      });
      animationRef.current = requestAnimationFrame(updateWaveform);
    };
    animationRef.current = requestAnimationFrame(updateWaveform);
  }, []);

  const startRecording = useCallback(() => {
    setIsRecording(true);
    setDuration(0);
    setAudioData([]);
    generateWaveform();

    durationRef.current = window.setInterval(() => {
      setDuration((prev) => prev + 1);
      setSpeechRate(120 + Math.floor(Math.random() * 80));
    }, 1000);
  }, [generateWaveform]);

  const stopRecording = useCallback(() => {
    setIsRecording(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    if (durationRef.current) {
      clearInterval(durationRef.current);
    }
    setSpeechRate(0);
  }, []);

  const toggleRecording = useCallback(() => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  }, [isRecording, startRecording, stopRecording]);

  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (durationRef.current) clearInterval(durationRef.current);
      if (audioContextRef.current) audioContextRef.current.close();
    };
  }, []);

  return {
    isRecording,
    audioData,
    duration,
    speechRate,
    startRecording,
    stopRecording,
    toggleRecording,
  };
}
