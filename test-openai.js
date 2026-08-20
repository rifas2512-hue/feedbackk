require('dotenv').config();
const OpenAI = require('openai');

async function testOpenAI() {
  console.log('🔍 Testing OpenAI Configuration...');
  console.log('====================================');
  
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (!apiKey) {
    console.log('❌ OPENAI_API_KEY is not set in .env file');
    console.log('💡 Add OPENAI_API_KEY=your-key-here to .env');
    return;
  }
  
  console.log('✅ API Key found in .env');
  console.log('📝 Key preview:', apiKey.substring(0, 20) + '...');
  console.log('📏 Key length:', apiKey.length);
  console.log('🔑 Key starts with "sk-":', apiKey.startsWith('sk-'));
  
  try {
    console.log('\n🔄 Initializing OpenAI client...');
    const openai = new OpenAI({ apiKey });
    
    console.log('🔄 Sending test request...');
    
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: "You are a helpful assistant." },
        { role: "user", content: "Say 'OpenAI is working!'" }
      ],
      max_tokens: 20
    });
    
    console.log('\n✅ SUCCESS!');
    console.log('📝 Response:', response.choices[0].message.content);
    console.log('📊 Tokens used:', response.usage.total_tokens);
  } catch (error) {
    console.log('\n❌ ERROR:');
    console.log('📝 Error message:', error.message);
    
    if (error.status === 401) {
      console.log('💡 Invalid API key. Check your OpenAI API key.');
    } else if (error.status === 429) {
      console.log('💡 Rate limit exceeded. Wait and try again.');
    } else if (error.code === 'ENOTFOUND') {
      console.log('💡 Network error. Check your internet connection.');
    }
    
    if (error.response) {
      console.log('📝 Response status:', error.response.status);
      console.log('📝 Response data:', error.response.data);
    }
  }
}

testOpenAI();
