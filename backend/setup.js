const readline = require('readline');
const fs = require('fs');
const path = require('path');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🚀 Blog Platform Backend Setup');
console.log('================================\n');

const askQuestion = (question) => {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
};

const setupEnvironment = async () => {
  try {
    console.log('📝 Setting up your environment variables...\n');
    
    // Get MongoDB password
    const dbPassword = await askQuestion('Enter your MongoDB Atlas password: ');
    
    // Read the current .env file
    let envContent = fs.readFileSync('.env', 'utf8');
    
    // Replace the placeholder with actual password
    envContent = envContent.replace('<db_password>', dbPassword);
    
    // Write back to .env file
    fs.writeFileSync('.env', envContent);
    
    console.log('\n✅ Environment variables configured successfully!');
    console.log('\n📋 Next steps:');
    console.log('1. Install dependencies: npm install');
    console.log('2. Create uploads directory: mkdir -p uploads/temp');
    console.log('3. Seed sample data (optional): npm run seed');
    console.log('4. Start development server: npm run dev');
    
    console.log('\n🔧 Optional configurations:');
    console.log('- Set up Google OAuth credentials in .env file');
    console.log('- Configure email settings for notifications');
    
    console.log('\n🌐 Your backend will be available at: http://localhost:5000');
    console.log('📊 Health check endpoint: http://localhost:5000/health');
    
    rl.close();
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    rl.close();
  }
};

setupEnvironment();