const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { GoogleGenerativeAI } = require("@google/generative-ai");

// مفتاح Gemini الخاص بك
const genAI = new GoogleGenerativeAI("AIzaSyCQ0NxtKQZ2kVPregE-3zj9Ds6KawIttHM");
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true, // مهم جداً للعمل في السيرفر
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

client.on('qr', (qr) => {
    console.log('امسح الرمز التالي بهاتفك:');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('✅ ممتاز! البوت شغال الآن.');
});

client.on('message', async (msg) => {
    // البوت سيرد فقط في المحادثات الفردية وليس المجموعات (لتجنب الإزعاج)
    const chat = await msg.getChat();
    if (!chat.isGroup) {
        try {
            const result = await model.generateContent(msg.body);
            const response = await result.response;
            await msg.reply(response.text());
        } catch (e) {
            console.error("خطأ في Gemini:", e);
        }
    }
});

client.initialize();