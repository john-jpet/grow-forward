export interface StoreItem {
  id:    string;
  name:  string;
  emoji: string;
  price: number;
}

export const STORE_ITEMS: StoreItem[] = [
  { id: 'rose',          name: 'Rose',          emoji: '🌹', price: 10 },
  { id: 'sunflower',     name: 'Sunflower',     emoji: '🌻', price: 20 },
  { id: 'tulip',         name: 'Tulip',         emoji: '🌷', price: 40 },
  { id: 'cherry-blossom',name: 'Cherry Blossom',emoji: '🌸', price: 60 },
];
