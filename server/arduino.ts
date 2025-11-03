/**
 * Arduino Serial Communication Module
 * 
 * This module handles communication with the Arduino Uno via serial port.
 * It manages proximity sensor detection (hold/release) and prize dispenser control.
 */

import { EventEmitter } from "events";

interface ArduinoConfig {
  portName?: string;
  baudRate?: number;
  autoConnect?: boolean;
}

type SensorEvent = "hold" | "release";

class ArduinoManager extends EventEmitter {
  private config: ArduinoConfig;
  private serialPort: any = null;
  private isConnected = false;
  private buffer = "";
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000; // milliseconds

  constructor(config: ArduinoConfig = {}) {
    super();
    this.config = {
      portName: config.portName || "COM3", // Default for Windows, change to /dev/ttyUSB0 for Linux
      baudRate: config.baudRate || 9600,
      autoConnect: config.autoConnect !== false,
    };

    if (this.config.autoConnect) {
      this.connect();
    }
  }

  /**
   * Connect to the Arduino serial port.
   */
  public async connect(): Promise<void> {
    try {
      // Dynamically import serialport only when needed
      const SerialPort = (await import("serialport")).default;

      this.serialPort = new SerialPort({
        path: this.config.portName,
        baudRate: this.config.baudRate,
      });

      this.serialPort.on("open", () => {
        this.isConnected = true;
        this.reconnectAttempts = 0;
        console.log("[Arduino] Connected to serial port", this.config.portName);
        this.emit("connected");
      });

      this.serialPort.on("data", (data: Buffer) => {
        this.handleData(data);
      });

      this.serialPort.on("error", (error: Error) => {
        console.error("[Arduino] Serial port error:", error);
        this.emit("error", error);
        this.handleDisconnection();
      });

      this.serialPort.on("close", () => {
        this.isConnected = false;
        console.log("[Arduino] Serial port closed");
        this.emit("disconnected");
        this.handleDisconnection();
      });
    } catch (error) {
      console.error("[Arduino] Failed to connect:", error);
      this.handleDisconnection();
    }
  }

  /**
   * Handle incoming data from Arduino.
   * Expected format: "H" for hold, "R" for release, "D<duration>" for dispense confirmation
   */
  private handleData(data: Buffer): void {
    this.buffer += data.toString();

    // Process complete lines
    const lines = this.buffer.split("\n");
    this.buffer = lines.pop() || ""; // Keep incomplete line in buffer

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      console.log("[Arduino] Received:", trimmed);

      if (trimmed === "H") {
        this.emit("sensor", "hold" as SensorEvent);
      } else if (trimmed === "R") {
        this.emit("sensor", "release" as SensorEvent);
      } else if (trimmed.startsWith("D")) {
        const duration = parseInt(trimmed.substring(1));
        this.emit("dispense", duration);
      }
    }
  }

  /**
   * Handle disconnection and attempt reconnection.
   */
  private handleDisconnection(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(
        `[Arduino] Reconnecting... (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`
      );
      setTimeout(() => {
        this.connect();
      }, this.reconnectDelay);
    } else {
      console.error(
        "[Arduino] Max reconnection attempts reached. Please check the device."
      );
      this.emit("maxReconnectAttemptsReached");
    }
  }

  /**
   * Send a command to the Arduino.
   * 'P' - Dispense main prize
   * 'C' - Dispense consolation prize
   */
  public async sendCommand(command: "P" | "C"): Promise<void> {
    if (!this.isConnected || !this.serialPort) {
      throw new Error("Arduino not connected");
    }

    return new Promise((resolve, reject) => {
      this.serialPort.write(command + "\n", (error: Error | null) => {
        if (error) {
          console.error("[Arduino] Failed to send command:", error);
          reject(error);
        } else {
          console.log("[Arduino] Sent command:", command);
          resolve();
        }
      });
    });
  }

  /**
   * Dispense the main prize.
   */
  public async dispensePrize(): Promise<void> {
    await this.sendCommand("P");
  }

  /**
   * Dispense the consolation prize.
   */
  public async dispenseConsolationPrize(): Promise<void> {
    await this.sendCommand("C");
  }

  /**
   * Disconnect from the Arduino.
   */
  public async disconnect(): Promise<void> {
    if (this.serialPort && this.isConnected) {
      return new Promise((resolve, reject) => {
        this.serialPort.close((error: Error | null) => {
          if (error) {
            console.error("[Arduino] Error closing port:", error);
            reject(error);
          } else {
            console.log("[Arduino] Disconnected");
            resolve();
          }
        });
      });
    }
  }

  /**
   * Get connection status.
   */
  public getStatus(): {
    isConnected: boolean;
    portName?: string;
    baudRate?: number;
  } {
    return {
      isConnected: this.isConnected,
      portName: this.config.portName,
      baudRate: this.config.baudRate,
    };
  }
}

// Export singleton instance
export const arduinoManager = new ArduinoManager();

// Export class for testing
export { ArduinoManager };
