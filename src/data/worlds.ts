export type Locale = 'vi' | 'ja';

export type DialogueLine = {
  role: 'A' | 'B';
  text: string;
  translations: Record<Locale, string>;
};

export type Mission = {
  id: string;
  title: string;
  emoji: string;
  description: string;
  dialogue: DialogueLine[];
  swapWords?: string[];
};

export type World = {
  id: string;
  title: string;
  emoji: string;
  color: string;
  missions: Mission[];
};

export const worlds: World[] = [
  {
    id: 'home',
    title: 'My Home',
    emoji: '🏠',
    color: '#FFD166',
    missions: [
      {
        id: 'home-hello',
        title: 'Say Hello',
        emoji: '👋',
        description: 'Practice a tiny greeting at home.',
        dialogue: [
          { role: 'A', text: 'Hello!', translations: { vi: 'Xin chào!', ja: 'こんにちは！' } },
          { role: 'B', text: 'Hi! How are you?', translations: { vi: 'Chào! Bạn khỏe không?', ja: 'やあ！元気？' } },
          { role: 'A', text: "I'm great!", translations: { vi: 'Mình rất khỏe!', ja: '元気だよ！' } }
        ]
      }
    ]
  },
  {
    id: 'family',
    title: 'My Family',
    emoji: '👨‍👩‍👧',
    color: '#FF9AA2',
    missions: [
      {
        id: 'family-who',
        title: 'Who is this?',
        emoji: '📸',
        description: 'Talk about family members.',
        dialogue: [
          { role: 'A', text: 'Who is this?', translations: { vi: 'Đây là ai?', ja: 'これはだれ？' } },
          { role: 'B', text: 'This is my mom.', translations: { vi: 'Đây là mẹ của mình.', ja: 'これは私のお母さんです。' } }
        ],
        swapWords: ['mom', 'dad', 'brother', 'sister', 'grandma']
      }
    ]
  },
  {
    id: 'school',
    title: 'School',
    emoji: '🏫',
    color: '#A0E7E5',
    missions: [
      {
        id: 'school-pencil',
        title: 'Borrow a Pencil',
        emoji: '✏️',
        description: 'Ask politely for a school item.',
        dialogue: [
          { role: 'A', text: 'Can I borrow your pencil?', translations: { vi: 'Mình mượn bút chì của bạn được không?', ja: '鉛筆を借りてもいい？' } },
          { role: 'B', text: 'Sure! Here you are.', translations: { vi: 'Được chứ! Đây nè.', ja: 'いいよ！どうぞ。' } },
          { role: 'A', text: 'Thank you!', translations: { vi: 'Cảm ơn!', ja: 'ありがとう！' } }
        ],
        swapWords: ['pencil', 'eraser', 'ruler', 'book']
      }
    ]
  },
  {
    id: 'food',
    title: 'Food & Drinks',
    emoji: '🍦',
    color: '#B4F8C8',
    missions: [
      {
        id: 'food-icecream',
        title: 'Buy an Ice Cream',
        emoji: '🍨',
        description: 'Order your favorite flavor.',
        dialogue: [
          { role: 'A', text: 'Hello! What would you like?', translations: { vi: 'Xin chào! Bạn muốn gì?', ja: 'こんにちは！何がほしいですか？' } },
          { role: 'B', text: "I'd like chocolate ice cream, please.", translations: { vi: 'Cho mình kem sô-cô-la nhé.', ja: 'チョコレートアイスをください。' } },
          { role: 'A', text: 'Here you are!', translations: { vi: 'Của bạn đây!', ja: 'はい、どうぞ！' } },
          { role: 'B', text: 'Thank you!', translations: { vi: 'Cảm ơn!', ja: 'ありがとう！' } }
        ],
        swapWords: ['chocolate', 'strawberry', 'vanilla', 'banana']
      }
    ]
  },
  {
    id: 'shopping',
    title: 'Shopping',
    emoji: '🛒',
    color: '#CDB4DB',
    missions: [
      {
        id: 'shopping-price',
        title: 'Ask the Price',
        emoji: '💰',
        description: 'Ask how much something costs.',
        dialogue: [
          { role: 'A', text: 'How much is this?', translations: { vi: 'Cái này bao nhiêu tiền?', ja: 'これはいくらですか？' } },
          { role: 'B', text: "It's five dollars.", translations: { vi: 'Giá 5 đô.', ja: '5ドルです。' } },
          { role: 'A', text: "I'll take it!", translations: { vi: 'Mình lấy nhé!', ja: 'これにします！' } }
        ]
      }
    ]
  }
];
