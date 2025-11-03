import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

interface VirtualKeyboardProps {
  onInputChange: (name: string, value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
}

const KEYS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '.', '@', '-', 'EMAIL', 'PHONE']
];

export default function VirtualKeyboard({ onInputChange, onSubmit, disabled }: VirtualKeyboardProps) {
  const [capsLock, setCapsLock] = useState(false);
  const [shiftLock, setShiftLock] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [disabled]);

  const handleKeyPress = (key: string) => {
    if (disabled) return;

    let newKey = key;
    
    // Handle caps lock and shift
    if (key === 'CAPS') {
      setCapsLock(!capsLock);
      return;
    }
    
    if (key === 'SHIFT') {
      setShiftLock(!shiftLock);
      return;
    }

    // Handle character input
    if (shiftLock && capsLock) {
      // Both shift and caps on - lowercase
      newKey = key.toLowerCase();
    } else if (shiftLock || capsLock) {
      // Either shift or caps on - uppercase
      newKey = key.toUpperCase();
    } else {
      // Normal case
      newKey = capsLock ? key.toLowerCase() : key.toUpperCase();
    }

    // Handle backspace
    if (key === 'BACKSPACE') {
      if (inputRef.current) {
        const currentValue = inputRef.current.value || '';
        const newValue = currentValue.slice(0, -1);
        inputRef.current.value = newValue;
        onInputChange(inputRef.current.name || '', newValue);
      }
      return;
    }

    // Handle space
    if (key === 'SPACE') {
      newKey = ' ';
    }

    // Handle clear
    if (key === 'CLEAR') {
      if (inputRef.current) {
        inputRef.current.value = '';
        onInputChange(inputRef.current.name || '', '');
      }
      return;
    }

    // Add character to input
    if (inputRef.current && newKey.length === 1) {
      const currentValue = inputRef.current.value || '';
      const newValue = currentValue + newKey;
      inputRef.current.value = newValue;
      onInputChange(inputRef.current.name || '', newValue);
    }

    // Reset shift after one character
    if (shiftLock) {
      setShiftLock(false);
    }
  };

  return (
    <Card className="p-4 bg-white shadow-lg">
      <div className="space-y-4">
        {/* Name Input */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Name
          </label>
          <Input
            ref={inputRef}
            name="name"
            placeholder="Enter your name"
            className="text-lg py-4 px-4 text-center"
            disabled={disabled}
            onChange={(e) => onInputChange('name', e.target.value)}
          />
        </div>

        {/* Email Input */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email
          </label>
          <Input
            name="email"
            type="email"
            placeholder="Enter your email"
            className="text-lg py-4 px-4 text-center"
            disabled={disabled}
            onChange={(e) => onInputChange('email', e.target.value)}
          />
        </div>

        {/* Phone Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Phone
          </label>
          <Input
            name="phone"
            type="tel"
            placeholder="Enter your phone number"
            className="text-lg py-4 px-4 text-center"
            disabled={disabled}
            onChange={(e) => onInputChange('phone', e.target.value)}
          />
        </div>

        {/* Virtual Keyboard */}
        <div className="border-2 border-gray-300 rounded-lg p-4 bg-gray-50">
          {/* Function Keys */}
          <div className="flex justify-between mb-2">
            <Button
              onClick={() => handleKeyPress('CAPS')}
              variant={capsLock ? "default" : "outline"}
              className="px-3 py-2 text-sm"
              disabled={disabled}
            >
              ⇪ CAPS
            </Button>
            <Button
              onClick={() => handleKeyPress('SHIFT')}
              variant={shiftLock ? "default" : "outline"}
              className="px-3 py-2 text-sm"
              disabled={disabled}
            >
              ⇧ SHIFT
            </Button>
            <Button
              onClick={() => handleKeyPress('CLEAR')}
              variant="outline"
              className="px-3 py-2 text-sm"
              disabled={disabled}
            >
              CLEAR
            </Button>
            <Button
              onClick={() => handleKeyPress('BACKSPACE')}
              variant="outline"
              className="px-3 py-2 text-sm"
              disabled={disabled}
            >
              ← BACK
            </Button>
            <Button
              onClick={() => handleKeyPress('EMAIL')}
              variant={inputRef.current?.name === 'email' ? "default" : "outline"}
              className="px-3 py-2 text-sm"
              disabled={disabled}
            >
              EMAIL
            </Button>
            <Button
              onClick={() => handleKeyPress('PHONE')}
              variant={inputRef.current?.name === 'phone' ? "default" : "outline"}
              className="px-3 py-2 text-sm"
              disabled={disabled}
            >
              PHONE
            </Button>
          </div>

          {/* Keyboard Rows */}
          {KEYS.map((row, rowIndex) => (
            <div key={rowIndex} className="flex justify-center gap-1 mb-2">
              {row.map((key) => (
                <Button
                  key={key}
                  onClick={() => handleKeyPress(key)}
                  variant="outline"
                  className={`w-12 h-12 text-lg font-bold ${
                    (capsLock || shiftLock) ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                  }`}
                  disabled={disabled}
                >
                  {key}
                </Button>
              ))}
            </div>
          ))}

          {/* Space Bar */}
          <div className="flex justify-center mt-2">
            <Button
              onClick={() => handleKeyPress('SPACE')}
              variant="outline"
              className="w-64 h-12 text-lg"
              disabled={disabled}
            >
              SPACE
            </Button>
          </div>

          {/* Status Indicators */}
          <div className="flex justify-center gap-4 mt-4 text-sm">
            <div className={`px-2 py-1 rounded ${
              capsLock ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              CAPS: {capsLock ? 'ON' : 'OFF'}
            </div>
            <div className={`px-2 py-1 rounded ${
              shiftLock ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              SHIFT: {shiftLock ? 'ON' : 'OFF'}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <Button
          onClick={onSubmit}
          size="lg"
          className="w-full text-xl py-6 px-12 mt-6"
          disabled={disabled}
        >
          Start Playing
        </Button>
      </div>
    </Card>
  );
}