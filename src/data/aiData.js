// The simulated AI dataset. "id" lets the chatbot replace some answers with REAL data
// from the database (see liveAnswer in ChatBot.jsx). "answer" is the fallback.
const aiData = [
  { id: 'specials', question: "What are today's specials?", keywords: ['special'], answer: "Today's special is Chicken Alfredo for $18.99." },
  { id: 'vegetarian', question: 'What vegetarian meals do you have?', keywords: ['vegetarian', 'vegan', 'veggie'], answer: 'We offer Vegetable Pasta, Margherita Pizza, and Garden Salad.' },
  { id: 'recommend', question: 'What do you recommend?', keywords: ['recommend', 'suggest'], answer: 'Based on popular orders, we recommend our Chicken Alfredo.' },
  { id: 'gluten', question: 'Do you have gluten-free options?', keywords: ['gluten'], answer: 'Yes. We offer gluten-free pasta and selected salads.' },
  { id: 'dessert', question: 'What is the most popular dessert?', keywords: ['dessert', 'sweet'], answer: 'Our Chocolate Lava Cake is our most popular dessert.' },
  { id: 'last-order', question: 'What did I order last time?', keywords: ['last time', 'last order', 'previous'], answer: 'Your previous order was Chicken Alfredo and Chocolate Lava Cake.' },
  { id: 'hours', question: 'What are your opening hours?', keywords: ['hour', 'open'], answer: "We're open Tuesday to Sunday, 11 AM to 10 PM. Closed on Mondays." },
];

export default aiData;