import axios from 'axios';

const BLYNK_TOKEN = "4bmWZr0U11YpkHSjOXK7Ervt1otZM8qJ"; // Same as ESP32
const BASE_URL = "https://blynk.cloud/external/api/get";

export interface EnergyData {
  voltage: number;
  current: number;
  power: number;
  energy: number;
  cost: number;
}

export const getEnergyData = async (): Promise<EnergyData | null> => {
  try {
    const response = await axios.get(
      `${BASE_URL}?token=${BLYNK_TOKEN}&V0&V1&V2&V3&V4`
    );

    const data = response.data;

    return {
      voltage: parseFloat(data.V0 || "0"),
      current: parseFloat(data.V1 || "0"),
      power: parseFloat(data.V2 || "0"),
      energy: parseFloat(data.V3 || "0"),
      cost: parseFloat(data.V4 || "0"),
    };
  } catch (error) {
    console.error("Blynk API Error:", error);
    return null;
  }
};