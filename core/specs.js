const phone = (Display, RAM, Storage, Camera, Battery) => ({ Display, RAM, Storage, Camera, Battery });
export const specs = {
  "1": phone("6.2 in AMOLED", "8 GB", "128 GB", "50 MP", "4000 mAh"),
  "2": phone("6.1 in OLED", "4 GB", "128 GB", "12 MP", "3240 mAh"),
  "3": phone("6.67 in AMOLED", "8 GB", "128 GB", "108 MP", "5000 mAh"),
  "4": phone("6.78 in AMOLED", "8 GB", "256 GB", "108 MP", "5000 mAh"),
  "5": phone("6.78 in AMOLED", "8 GB", "256 GB", "50 MP", "5000 mAh"),
  "6": phone("6.5 in AMOLED", "6 GB", "128 GB", "50 MP", "5000 mAh"),
  "7": { Type: "Wireless earbuds", Connection: "Bluetooth", Feature: "Noise cancelling" },
  "8": { Type: "Wall charger", Power: "20 W", Port: "USB-C" },
  "9": { Type: "Power bank", Capacity: "20000 mAh" }
};
export const specsOf = p => {
  const all = { ...specs[p.id], ...p.details, ...(p.ram && { RAM: p.ram }), ...(p.storage && { Storage: p.storage }) };
  if (p.details?.["Rear camera"]) delete all.Camera;
  return all;
};
