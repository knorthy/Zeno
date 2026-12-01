import { createContext, useContext, useState, type ReactNode } from 'react';

export type Answer = { id: string; author: string; age: string; body: string; votes: number };
export type Post = {
  id: string;
  title: string;
  body: string;
  author: string;
  age: string;
  votes: number;
  solved: boolean;
  tags: string[];
  components: string[];
  answers: Answer[];
};

export const ME = 'tiffany';
export const OWNED_COMPONENTS = ['ESP32', 'DHT22', 'Arduino Uno', 'HC-SR04', 'SG90 Servo', '10k Resistor'];

// shortcut: keyword matching stands in for the planned LLM extraction, swap for a backend call.
const KNOWN = ['ESP32', 'ESP8266', 'Arduino Uno', 'Arduino Nano', 'Raspberry Pi Pico', 'DHT22', 'DHT11', 'BME280',
  'HC-SR04', 'SG90 Servo', 'MPU6050', 'OLED SSD1306', 'NeoPixel', 'L298N', 'Relay', '10k Resistor'];
export const ALL_COMPONENTS = KNOWN;
export const extractComponents = (text: string) =>
  KNOWN.filter((c) => text.toLowerCase().includes(c.toLowerCase()));

const SEED: Post[] = [
  {
    id: '1', author: 'maker_jo', age: '2 hours ago', votes: 24, solved: false,
    title: 'ESP32 deep sleep drains battery faster than expected',
    body: 'I have an ESP32 with a DHT22 reading temperature every 10 minutes and deep sleep in between. My 2000mAh LiPo only lasts 4 days. Expected weeks. Is the DHT22 leaking power while the ESP32 sleeps?',
    tags: ['power', 'deep-sleep'], components: ['ESP32', 'DHT22'],
    answers: [{ id: 'a1', author: 'volt_vera', age: '1 hour ago', votes: 6,
      body: 'Power the DHT22 from a GPIO and drive it LOW before sleeping. Also check your dev board: the USB-UART chip and LED draw several mA regardless of sleep.' }],
  },
  {
    id: '2', author: 'solder_sam', age: '5 hours ago', votes: 17, solved: true,
    title: 'HC-SR04 reads 0 cm at random on Arduino Uno',
    body: 'Distance sensor works for a while, then reports 0 cm for a few readings. Wired to pins 9 and 10, powered from USB.',
    tags: ['sensors', 'debugging'], components: ['Arduino Uno', 'HC-SR04'],
    answers: [
      { id: 'a2', author: 'pulse_pat', age: '4 hours ago', votes: 12,
        body: 'pulseIn() returns 0 on timeout. Add a timeout argument and ignore zero readings; also add a 60 ms delay between pings.' },
      { id: 'a3', author: 'maker_jo', age: '3 hours ago', votes: 2, body: 'Fixed it, the 60 ms delay did it. Thanks!' },
    ],
  },
  {
    id: '3', author: 'pixel_pia', age: '1 day ago', votes: 9, solved: false,
    title: 'Show & tell: weather station with BME280 and OLED SSD1306',
    body: 'Built a pocket weather station on a Raspberry Pi Pico. Shows temperature, humidity and pressure with a 24h graph. Code and wiring notes below, feedback welcome.',
    tags: ['showcase', 'i2c'], components: ['Raspberry Pi Pico', 'BME280', 'OLED SSD1306'], answers: [],
  },
  {
    id: '4', author: 'servo_sue', age: '2 days ago', votes: 5, solved: false,
    title: 'SG90 servo jitters when ESP32 WiFi is active',
    body: 'Servo twitches whenever the ESP32 transmits. Using the LEDC PWM on GPIO 18. Separate 5V supply for the servo.',
    tags: ['pwm', 'wifi'], components: ['ESP32', 'SG90 Servo'],
    answers: [{ id: 'a4', author: 'volt_vera', age: '2 days ago', votes: 3,
      body: 'Add a 470µF capacitor across the servo supply and make sure grounds are shared.' }],
  },
];

type Store = {
  posts: Post[];
  addPost: (p: Pick<Post, 'title' | 'body' | 'tags'>) => void;
  addAnswer: (postId: string, body: string) => void;
};
const PostsContext = createContext<Store | null>(null);

export function PostsProvider({ children }: { children: ReactNode }) {
  const [posts, setPosts] = useState(SEED);
  const store: Store = {
    posts,
    addPost: (p) =>
      setPosts((all) => [
        { ...p, id: String(Date.now()), author: ME, age: 'just now', votes: 0, solved: false,
          components: extractComponents(`${p.title} ${p.body}`), answers: [] },
        ...all,
      ]),
    addAnswer: (postId, body) =>
      setPosts((all) =>
        all.map((p) =>
          p.id === postId
            ? { ...p, answers: [...p.answers, { id: String(Date.now()), author: ME, age: 'just now', votes: 0, body }] }
            : p,
        ),
      ),
  };
  return <PostsContext.Provider value={store}>{children}</PostsContext.Provider>;
}

export function usePosts() {
  const ctx = useContext(PostsContext);
  if (!ctx) throw new Error('usePosts must be used inside PostsProvider');
  return ctx;
}
